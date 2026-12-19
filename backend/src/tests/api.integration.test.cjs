const request = require('supertest');
const mongoose = require('mongoose');
const { randomUUID } = require('node:crypto');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.TRUST_PROXY_HOPS = '1';
process.env.JWT_SECRET = randomUUID();
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test';
process.env.BREVO_API_KEY = 'mock';
process.env.MAIL_FROM_EMAIL = 'no-reply@example.test';
process.env.MAIL_FROM_NAME = 'Kinetra';
process.env.GEMINI_API_KEY = 'mock';

const { createApp } = require('../../dist/app');
const User = require('../../dist/models/User').default;
const Session = require('../../dist/models/WorkoutSession').default;
const Stats = require('../../dist/models/UserStats').default;
const Diet = require('../../dist/models/DietPlan').default;
let database;
let http;
let codes;
let mealRequests;
let clientNumber = 0;

beforeAll(async () => {
    database = await MongoMemoryServer.create();
    await mongoose.connect(database.getUri());
    await Promise.all([User.init(), Session.init(), Stats.init(), Diet.init()]);
});
afterAll(async () => {
    await mongoose.disconnect();
    await database?.stop();
});
beforeEach(async () => {
    await Promise.all([User, Session, Stats, Diet].map((model) => model.deleteMany({})));
    const app = request(createApp());
    const ip = '192.0.2.' + ++clientNumber;
    http = Object.fromEntries(
        ['get', 'post', 'put', 'delete'].map((method) => [
            method,
            (path) => app[method](path).set('X-Forwarded-For', ip),
        ]),
    );
    codes = new Map();
    mealRequests = 0;
    jest.spyOn(global, 'fetch').mockImplementation(async (url, options) => {
        const body = JSON.parse(options.body);
        if (String(url) === 'https://api.brevo.com/v3/smtp/email') {
            codes.set(body.to[0].email, body.htmlContent.match(/>(\d{6})<\/p>/)[1]);
            return Response.json({}, { status: 201 });
        }
        if (String(url).endsWith('/interactions')) {
            const { targets } = JSON.parse(body.input);
            const meals = ['Breakfast', 'Dinner'].map((name, i) => ({
                name,
                description: 'Rice and lentils',
                calories: Math[i ? 'ceil' : 'floor'](targets.calories / 2),
                protein: targets.protein / 2,
                carbs: targets.carbs / 2,
                fats: targets.fats / 2,
            }));
            mealRequests++;
            return Response.json({
                status: 'completed',
                steps: [
                    { type: 'model_output', content: [{ type: 'text', text: JSON.stringify({ meals }) }] },
                ],
            });
        }
        throw Error('Unexpected external request');
    });
});
afterEach(() => jest.restoreAllMocks());

async function register(name) {
    const email = name + '@example.test';
    const { body } = await http
        .post('/api/auth/register')
        .send({
            email,
            password: 'TestPassword12',
            name,
            age: 30,
            height: 175,
            weight: 70,
            goal: 'Maintain',
        })
        .expect(201);
    expect(body.data.user.password).toBeUndefined();
    return { email, id: body.data.user.id, auth: 'Bearer ' + body.data.token };
}

test('register, login, duplicate rejection, and protected profile', async () => {
    const account = await register('alice');
    await http
        .post('/api/auth/login')
        .send({ email: account.email, password: 'WrongPassword12' })
        .expect(401);
    await http.post('/api/auth/login').send({ email: account.email, password: 'TestPassword12' }).expect(200);
    await http.get('/api/user/profile').expect(401);
    await http.get('/api/user/profile').set('Authorization', account.auth).expect(200);
    await http
        .post('/api/auth/register')
        .send({ email: account.email, password: 'TestPassword12', name: 'Alice' })
        .expect(400);
});

test('reset verifies and consumes a valid OTP and gives the same response for unknown email', async () => {
    const account = await register('reset');
    const known = await http.post('/api/auth/forgot-password').send({ email: account.email }).expect(200);
    const unknown = await http
        .post('/api/auth/forgot-password')
        .send({ email: 'missing@example.test' })
        .expect(200);
    expect(known.body).toEqual(unknown.body);
    const otp = codes.get(account.email);
    await http.post('/api/auth/verify-otp').send({ email: account.email, otp }).expect(200);
    const reset = { email: account.email, otp, newPassword: 'ChangedPassword12' };
    await http.post('/api/auth/reset-password').send(reset).expect(200);
    await http.post('/api/auth/reset-password').send(reset).expect(400);
    await http
        .post('/api/auth/login')
        .send({ email: account.email, password: reset.newPassword })
        .expect(200);
});

test('five wrong OTPs and expiry prevent password reset', async () => {
    const account = await register('locked');
    await http.post('/api/auth/forgot-password').send({ email: account.email }).expect(200);
    const otp = codes.get(account.email);
    for (let i = 0; i < 5; i++) {
        await http
            .post('/api/auth/verify-otp')
            .send({ email: account.email, otp: otp === '000000' ? '000001' : '000000' })
            .expect(400);
    }
    const payload = { email: account.email, otp, newPassword: 'ChangedPassword12' };
    await http.post('/api/auth/reset-password').send(payload).expect(400);
    await User.updateOne(
        { _id: account.id },
        { otp_attempts: 0, otp_expires_at: new Date(Date.now() - 1000) },
    );
    await http.post('/api/auth/reset-password').send(payload).expect(400);
});

test('session idempotency, cursor paging, duration, streak, and account deletion cascade', async () => {
    const account = await register('workout');
    const headers = { Authorization: account.auth };
    for (let day = 0; day < 3; day++) {
        const data = {
            requestId: randomUUID(),
            exerciseId: 'squats',
            totalReps: 10,
            durationSeconds: 120,
            formScore: 80,
            completedAt: new Date(Date.now() - day * 86400000).toISOString(),
        };
        await http.post('/api/workouts/session').set(headers).send(data).expect(201);
        await http.post('/api/workouts/session').set(headers).send(data).expect(201);
    }
    const first = (await http.get('/api/workouts/history?limit=2').set(headers).expect(200)).body.data;
    const second = (
        await http
            .get('/api/workouts/history')
            .query({ cursor: first.nextCursor, limit: 2 })
            .set(headers)
            .expect(200)
    ).body.data;
    expect(new Set([...first.items, ...second.items].map((entry) => entry.id)).size).toBe(3);
    expect(second.nextCursor).toBeNull();
    const activity = (await http.get('/api/workouts/activity').set(headers).expect(200)).body.data;
    expect(activity.streak).toBe(3);
    expect(activity.totals).toMatchObject({ workouts: 3, totalReps: 30, durationSeconds: 360 });
    await Diet.create({ userId: account.id, dailyCalories: 2000, protein: 125, carbs: 240, fats: 60 });
    await http.delete('/api/user').set(headers).expect(200);
    for (const model of [Diet, Session, Stats])
        expect(await model.countDocuments({ userId: account.id })).toBe(0);
    await http.get('/api/auth/me').set(headers).expect(401);
});

test('generated diet, preferences and cache headers stay isolated across accounts', async () => {
    const first = await register('coach');
    const second = await register('other');
    await http
        .put('/api/diet/preferences')
        .set('Authorization', first.auth)
        .send({
            dietType: 'Plant based',
            allergies: [],
            intermittentFasting: false,
            equationSex: 'female',
            activity: 'light',
        })
        .expect(200);
    await http.post('/api/diet/generate').set('Authorization', first.auth).expect(201);
    expect(mealRequests).toBe(1);
    const firstRead = await http.get('/api/diet').set('Authorization', first.auth).expect(200);
    expect(firstRead.headers['cache-control']).toContain('no-store');
    expect(firstRead.body.data.plan.meals).toHaveLength(2);
    const secondRead = await http.get('/api/diet').set('Authorization', second.auth).expect(200);
    expect(secondRead.body.data.plan).toBeNull();
    expect(secondRead.body.data.preferences.dietType).toBeUndefined();
    await http.get('/api/diet').expect(401);
});

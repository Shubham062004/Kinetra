const request = require('supertest');
jest.mock('mongoose', () => global.integrationMongoose);
const mongoose = require('mongoose');
const { randomUUID } = require('node:crypto');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.TRUST_PROXY_HOPS = '1';
process.env.JWT_SECRET = randomUUID();
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test';
process.env.RESEND_API_KEY = 'mock';
process.env.MAIL_FROM_EMAIL = 'no-reply@example.test';
process.env.MAIL_FROM_NAME = 'Kinetra';
process.env.GEMINI_API_KEY = 'mock';
process.env.GOOGLE_CLIENT_IDS = 'local-test-client';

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
    database = await MongoMemoryServer.create({ instance: { launchTimeout: 60_000 } });
    await mongoose.connect(database.getUri(), { serverSelectionTimeoutMS: 5_000 });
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
        ['get', 'post', 'put', 'patch', 'delete'].map((method) => [
            method,
            (path) => app[method](path).set('X-Forwarded-For', ip),
        ]),
    );
    codes = new Map();
    mealRequests = 0;
    jest.spyOn(global, 'fetch').mockImplementation(async (url, options) => {
        const body = JSON.parse(options.body);
        if (String(url) === 'https://api.resend.com/emails') {
            if (
                options.method !== 'POST' ||
                options.headers.Authorization !== 'Bearer mock' ||
                body.from !== 'Kinetra <no-reply@example.test>'
            ) {
                throw Error('Incorrect Resend request configuration');
            }
            codes.set(body.to[0], body.html.match(/>(\d{6})<\/p>/)[1]);
            return Response.json({ id: 'reset-email' });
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

const jwt = require('jsonwebtoken');

const protectedRoutes = [
    ['post', '/api/auth/change-password'],
    ['get', '/api/auth/me'],
    ['get', '/api/user/profile'],
    ['put', '/api/user/profile'],
    ['get', '/api/user/stats'],
    ['patch', '/api/user/settings'],
    ['delete', '/api/user'],
    ['get', '/api/dashboard/summary'],
    ['get', '/api/workouts'],
    ['get', '/api/workouts/history'],
    ['get', '/api/workouts/activity'],
    ['post', '/api/workouts/session'],
    ['get', '/api/progress/weekly'],
    ['get', '/api/diet'],
    ['put', '/api/diet/preferences'],
    ['post', '/api/diet/generate'],
    ['post', '/api/ai/diet/generate'],
    ['post', '/api/ai/chat'],
];
const publicRoutes = [
    ['get', '/'],
    ['get', '/health'],
    ...['register', 'login', 'forgot-password', 'verify-otp', 'reset-password', 'google'].map((op) => [
        'post',
        '/api/auth/' + op,
    ]),
];

test('every protected route rejects missing and expired sessions', async () => {
    const account = await register('token-check');
    const expired = jwt.sign({ id: account.id }, process.env.JWT_SECRET, {
        expiresIn: -60,
        algorithm: 'HS256',
    });
    for (const [method, path] of protectedRoutes) {
        await http[method](path).expect(401);
        await http[method](path)
            .set('Authorization', 'Bearer ' + expired)
            .expect(401);
    }
    await http.get('/api/auth/me').set('Authorization', 'Bearer invalid-session').expect(401);
});

test('every registered endpoint rejects an unexpected query field', async () => {
    const account = await register('request-validation');
    for (const [method, path] of [...publicRoutes, ...protectedRoutes]) {
        const response = await http[method](path)
            .set('Authorization', account.auth)
            .query({ unexpected: 'unrecognized' })
            .expect(400);
        expect(response.body.error.code).toBe('INVALID_REQUEST');
    }
});

test('a new account can edit its profile and preferences and sees consistent empty activity', async () => {
    await http.get('/').expect(200);
    await http.get('/health?deep=1').expect(200);
    const account = await register('profile');
    const auth = { Authorization: account.auth };
    const changes = { name: 'José', primaryGoal: 'Maintain', weeklyCommitment: 7 };
    const updated = await http.put('/api/user/profile').set(auth).send(changes).expect(200);
    expect(updated.body.data).toMatchObject(changes);
    await http.patch('/api/user/settings').set(auth).send({ notifications: false }).expect(200);
    const profile = await http.get('/api/auth/me').set(auth).expect(200);
    expect(profile.body.data).toMatchObject({ ...changes, preferences: { notifications: false } });
    const stats = await http.get('/api/user/stats').set(auth).expect(200);
    expect(stats.body.data).toEqual({ workouts: 0, durationSeconds: 0, totalReps: 0, calories: 0 });
    for (const path of ['/api/dashboard/summary', '/api/progress/weekly', '/api/workouts/activity']) {
        const result = await http.get(path).set(auth).expect(200);
        expect(result.body.data).toMatchObject({ totals: stats.body.data, averageScore: null, streak: 0 });
        expect(result.body.data.week).toHaveLength(7);
    }
    await http.put('/api/user/profile').set(auth).send({ weeklyCommitment: 8 }).expect(400);
    await http.put('/api/user/profile').set(auth).send({ email: 'another@example.test' }).expect(400);
});

test('catalog, history and workout input enforce page and duration boundaries', async () => {
    const account = await register('boundaries');
    const auth = { Authorization: account.auth };
    const results = await http.get('/api/workouts?search=squat&limit=1').set(auth).expect(200);
    expect(results.body.data).toHaveLength(1);
    const last = await http.get('/api/workouts?offset=100000').set(auth).expect(200);
    expect(last.body.data).toEqual([]);
    for (const path of ['/api/workouts', '/api/workouts/history']) {
        for (const limit of [-1, 0, 101]) await http.get(path).set(auth).query({ limit }).expect(400);
    }
    await http.get('/api/workouts/history?cursor=invalid').set(auth).expect(400);
    const session = {
        exerciseId: 'squats',
        requestId: randomUUID(),
        totalReps: 0,
        durationSeconds: 86_400,
        formScore: null,
    };
    await http
        .post('/api/workouts/session')
        .set(auth)
        .send({ ...session, durationSeconds: 86_401 })
        .expect(400);
    await http
        .post('/api/workouts/session')
        .set(auth)
        .send({ ...session, exerciseId: 'planks' })
        .expect(400);
    await http.post('/api/workouts/session').set(auth).send(session).expect(201);
    const totals = await http.get('/api/user/stats').set(auth).expect(200);
    expect(totals.body.data).toMatchObject({ workouts: 1, totalReps: 0, durationSeconds: 86_400 });
});

test('Google sign-in accepts verified local provider fixtures and rejects unverified email', async () => {
    const { OAuth2Client } = require('google-auth-library');
    const email = 'identity@example.test';
    const verify = jest.spyOn(OAuth2Client.prototype, 'verifyIdToken');
    verify.mockResolvedValueOnce({ getPayload: () => ({ email, email_verified: false }) });
    await http.post('/api/auth/google').send({ idToken: 'local-fixture' }).expect(401);
    verify.mockResolvedValue({ getPayload: () => ({ email, email_verified: true, name: 'Identity' }) });
    const signedIn = await http.post('/api/auth/google').send({ idToken: 'local-fixture' }).expect(200);
    expect(signedIn.body.data.user.email).toBe(email);
    expect(verify).toHaveBeenCalledWith({ idToken: 'local-fixture', audience: ['local-test-client'] });
    await http.post('/api/auth/google').send({ idToken: 'local-fixture' }).expect(200);
    expect(await User.countDocuments({ email })).toBe(1);
});

test('coach and the alternate diet route return structured data with the provider mocked', async () => {
    const account = await register('nutrition');
    const auth = { Authorization: account.auth };
    const reply = { type: 'text', message: 'Use a controlled tempo.' };
    global.fetch.mockResolvedValueOnce(
        Response.json({
            status: 'completed',
            steps: [{ type: 'model_output', content: [{ type: 'text', text: JSON.stringify({ reply }) }] }],
        }),
    );
    const chat = await http.post('/api/ai/chat').set(auth).send({ message: 'Help with squats' }).expect(200);
    expect(chat.body.data).toEqual(reply);
    await http
        .post('/api/ai/chat')
        .set(auth)
        .send({ message: 'a'.repeat(1001) })
        .expect(400);
    await http
        .put('/api/diet/preferences')
        .set(auth)
        .send({
            allergies: [],
            intermittentFasting: false,
            equationSex: 'male',
            activity: 'light',
        })
        .expect(200);
    const generated = await http.post('/api/ai/diet/generate').set(auth).expect(201);
    const saved = await http.get('/api/diet').set(auth).expect(200);
    expect(saved.body.data).toEqual(generated.body.data);
    await http.post('/api/diet/generate').set(auth).expect(429);
    expect(mealRequests).toBe(1);
});

test('login, settings, workout and diet reject unexpected body field types', async () => {
    const account = await register('bad-types');
    await http.post('/api/auth/login').send({ email: 7, password: false }).expect(400);
    await http
        .patch('/api/user/settings')
        .set('Authorization', account.auth)
        .send({ notifications: 'yes' })
        .expect(400);
    await http
        .post('/api/workouts/session')
        .set('Authorization', account.auth)
        .send({
            requestId: randomUUID(),
            exerciseId: 'squats',
            totalReps: 5,
            durationSeconds: -1,
            formScore: 80,
        })
        .expect(400);
    await http
        .put('/api/diet/preferences')
        .set('Authorization', account.auth)
        .send({ intermittentFasting: false, allergies: 'milk' })
        .expect(400);
    await http
        .get('/api/diet')
        .set('Origin', 'https://unconfigured.example.test')
        .set('Authorization', account.auth)
        .expect(403);
});

test('parallel saves count unique requests and private cursor IDs stay scoped to their owner', async () => {
    const account = await register('parallel');
    const another = await register('parallel-other');
    const payload = {
        exerciseId: 'squats',
        requestId: randomUUID(),
        totalReps: 5,
        durationSeconds: 30,
        formScore: 80,
    };
    const send = (requestId) =>
        http
            .post('/api/workouts/session')
            .set('Authorization', account.auth)
            .send({ ...payload, requestId })
            .expect(201);
    const responses = await Promise.all([
        ...Array.from({ length: 8 }, () => send(payload.requestId)),
        ...Array.from({ length: 8 }, () => send(randomUUID())),
    ]);
    expect(new Set(responses.map((r) => r.body.data.id)).size).toBe(9);
    const stats = await Stats.findOne({ userId: account.id }).lean();
    expect(stats.workouts).toBe(9);
    expect(stats.durationSeconds).toBe(270);
    const result = await http
        .get('/api/workouts/history')
        .set('Authorization', another.auth)
        .query({ cursor: responses[0].body.data.id })
        .expect(200);
    expect(result.body.data).toEqual({ items: [], nextCursor: null });
});

test('workouts on either side of UTC midnight group into the correct local dates', async () => {
    const account = await register('midnight');
    await Session.insertMany(
        ['2025-02-01T23:50:00Z', '2025-02-02T00:10:00Z'].map((completedAt) => ({
            userId: account.id,
            exerciseId: 'squats',
            completedAt,
            totalReps: 5,
            durationSeconds: 60,
        })),
    );
    jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2025-02-02T12:00:00Z'));
    const utc = await http
        .get('/api/workouts/activity?offset=0')
        .set('Authorization', account.auth)
        .expect(200);
    const east = await http
        .get('/api/workouts/activity?offset=330')
        .set('Authorization', account.auth)
        .expect(200);
    const west = await http
        .get('/api/workouts/activity?offset=-480')
        .set('Authorization', account.auth)
        .expect(200);
    expect(utc.body.data).toMatchObject({ streak: 2, today: { durationSeconds: 60 } });
    expect(east.body.data).toMatchObject({ streak: 1, today: { durationSeconds: 120 } });
    expect(west.body.data).toMatchObject({ streak: 1, today: { durationSeconds: 0 } });
    expect(west.body.data.week.at(-2)).toMatchObject({ durationSeconds: 120 });
});

test('10,000 stored sessions return bounded history and accurate totals', async () => {
    const account = await register('large-history');
    const end = Date.now();
    await Session.insertMany(
        Array.from({ length: 10_000 }, (_, i) => ({
            userId: account.id,
            exerciseId: 'squats',
            completedAt: new Date(end - i * 1000),
            totalReps: 5,
            durationSeconds: 20,
            formScore: 90,
        })),
    );
    const first = (
        await http.get('/api/workouts/history?limit=100').set('Authorization', account.auth).expect(200)
    ).body.data;
    const second = (
        await http
            .get('/api/workouts/history')
            .query({ cursor: first.nextCursor, limit: 100 })
            .set('Authorization', account.auth)
            .expect(200)
    ).body.data;
    expect(first.items).toHaveLength(100);
    expect(second.items).toHaveLength(100);
    expect(new Set([...first.items, ...second.items].map((item) => item.id)).size).toBe(200);
    const stats = await http.get('/api/workouts/activity').set('Authorization', account.auth).expect(200);
    expect(stats.body.data.totals).toMatchObject({
        workouts: 10_000,
        totalReps: 50_000,
        durationSeconds: 200_000,
    });
    expect(stats.body.data.averageScore).toBe(90);
});

test('Gemini timeouts retry once and quota errors do not retry', async () => {
    const account = await register('ai-errors');
    const ask = () =>
        http
            .post('/api/ai/chat')
            .set('Authorization', account.auth)
            .send({ message: 'How can I improve my squat?' });
    global.fetch.mockResolvedValueOnce(new Response('', { status: 429 }));
    const quota = await ask().expect(429);
    expect(quota.body.error.code).toBe('AI_QUOTA');
    expect(global.fetch).toHaveBeenCalledTimes(1);
    global.fetch.mockClear().mockImplementation(async (_url, input) => {
        throw input.signal.reason;
    });
    const deadline = AbortSignal.abort(new DOMException('Fixture deadline', 'TimeoutError'));
    const timeout = jest.spyOn(AbortSignal, 'timeout');
    for (let i = 0; i < 2; i++) timeout.mockReturnValueOnce(deadline);
    const response = await ask().expect(504);
    expect(response.body.error.code).toBe('AI_TIMEOUT');
    expect(global.fetch).toHaveBeenCalledTimes(2);
});

test('password change and reset revoke every previously issued session', async () => {
    const account = await register('revocation');
    const second = await http
        .post('/api/auth/login')
        .send({ email: account.email, password: 'TestPassword12' })
        .expect(200);
    await http
        .post('/api/auth/change-password')
        .set('Authorization', account.auth)
        .send({ currentPassword: 'TestPassword12', newPassword: 'ReplacementPassword12' })
        .expect(200);
    await http.get('/api/auth/me').set('Authorization', account.auth).expect(401);
    await http
        .get('/api/auth/me')
        .set('Authorization', 'Bearer ' + second.body.data.token)
        .expect(401);
    const updated = await http
        .post('/api/auth/login')
        .send({ email: account.email, password: 'ReplacementPassword12' })
        .expect(200);
    const active = 'Bearer ' + updated.body.data.token;
    await http.get('/api/auth/me').set('Authorization', active).expect(200);
    await http.post('/api/auth/forgot-password').send({ email: account.email }).expect(200);
    await http
        .post('/api/auth/reset-password')
        .send({
            email: account.email,
            otp: codes.get(account.email),
            newPassword: 'ResetPassword12',
        })
        .expect(200);
    await http.get('/api/auth/me').set('Authorization', active).expect(401);
});

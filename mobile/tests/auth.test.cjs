const { validateLogin, validateSignup } = require('@/features/auth/utils/validation');

test('validateSignup builds a clean payload with optional fields omitted or parsed', () => {
  const minimal = validateSignup({
    name: '  Asha  ',
    email: '  asha@example.com ',
    password: 'Password1',
    confirm: 'Password1',
    accepted: true,
    info: { age: '', height: '', weight: '', goal: '' },
  });
  expect(minimal.firstError).toBeUndefined();
  expect(minimal.payload).toEqual({
    name: 'Asha',
    email: 'asha@example.com',
    password: 'Password1',
    age: undefined,
    height: undefined,
    weight: undefined,
    goal: undefined,
  });

  const full = validateSignup({
    name: 'Asha',
    email: 'asha@example.com',
    password: 'Password1',
    confirm: 'Password1',
    accepted: true,
    info: { age: '22', height: '170', weight: '50.5', goal: ' Gain ' },
  });
  expect(full.payload).toEqual({
    name: 'Asha',
    email: 'asha@example.com',
    password: 'Password1',
    age: 22,
    height: 170,
    weight: 50.5,
    goal: 'Gain',
  });
});

test('validateSignup catches invalid measurements, password mismatch, and missing terms', () => {
  const bad = validateSignup({
    name: 'A',
    email: 'not-an-email',
    password: 'weak',
    confirm: 'different',
    accepted: false,
    info: { age: '22.5', height: '0', weight: 'abc', goal: '' },
  });
  expect(bad.payload).toBeUndefined();
  expect(bad.errors.name).toBeDefined();
  expect(bad.errors.email).toBeDefined();
  expect(bad.errors.age).toBe('Age must be a whole number.');
  expect(bad.errors.height).toBe('Height must be between 1 and 350.');
  expect(bad.errors.weight).toBe('Enter a valid weight.');
  expect(bad.errors.password).toBeDefined();
  expect(bad.errors.confirm).toBe('Passwords do not match.');
  expect(bad.errors.terms).toBe('Accept the terms of service to continue.');
});

test('validateLogin trims email and reports missing fields clearly', () => {
  const ok = validateLogin({ email: ' user@example.com ', password: 'secret' });
  expect(ok.firstError).toBeUndefined();
  expect(ok.email).toBe('user@example.com');

  const missing = validateLogin({ email: 'bad', password: '' });
  expect(missing.errors.email).toBe('Enter a valid email address.');
  expect(missing.errors.password).toBe('Enter your password.');
});

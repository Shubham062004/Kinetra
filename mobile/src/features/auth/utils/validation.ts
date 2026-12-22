import { z } from 'zod';
import { isStrongPassword, passwordHint } from '../../../../../backend/src/shared/password';

export type SignupInfo = {
  age: string;
  height: string;
  weight: string;
  goal: string;
};

export type AuthField = 'name' | 'email' | 'age' | 'height' | 'weight' | 'goal' | 'password' | 'confirm' | 'otp' | 'terms';
export type FieldErrors = Partial<Record<AuthField, string>>;

function parseOptionalNumber(
  raw: string,
  opts: { label: string; integer?: boolean; min: number; max: number },
): { value?: number; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return {};
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { error: `Enter a valid ${opts.label.toLowerCase()}.` };
  }
  if (opts.integer && !Number.isInteger(parsed)) {
    return { error: `${opts.label} must be a whole number.` };
  }
  if (parsed < opts.min || parsed > opts.max) {
    return { error: `${opts.label} must be between ${opts.min} and ${opts.max}.` };
  }
  return { value: parsed };
}

export function validateSignup(input: {
  name: string;
  email: string;
  password: string;
  confirm: string;
  accepted: boolean;
  info: SignupInfo;
}): {
  errors: FieldErrors;
  firstError?: string;
  payload?: {
    name: string;
    email: string;
    password: string;
    age?: number;
    height?: number;
    weight?: number;
    goal?: string;
  };
} {
  const errors: FieldErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const goal = input.info.goal.trim();

  if (name.length < 2) errors.name = 'Enter your name (at least 2 characters).';
  if (!z.email().safeParse(email).success) errors.email = 'Enter a valid email address.';

  const age = parseOptionalNumber(input.info.age, { label: 'Age', integer: true, min: 1, max: 130 });
  if (age.error) errors.age = age.error;

  const height = parseOptionalNumber(input.info.height, { label: 'Height', min: 1, max: 350 });
  if (height.error) errors.height = height.error;

  const weight = parseOptionalNumber(input.info.weight, { label: 'Weight', min: 1, max: 1000 });
  if (weight.error) errors.weight = weight.error;

  if (goal.length > 150) errors.goal = 'Keep your goal under 150 characters.';
  if (!isStrongPassword(input.password)) errors.password = passwordHint;
  if (!input.confirm) errors.confirm = 'Confirm your password.';
  else if (input.password !== input.confirm) errors.confirm = 'Passwords do not match.';
  if (!input.accepted) errors.terms = 'Accept the terms of service to continue.';

  const firstError = Object.values(errors)[0];
  if (firstError) return { errors, firstError };

  return {
    errors,
    payload: {
      name,
      email,
      password: input.password,
      age: age.value,
      height: height.value,
      weight: weight.value,
      goal: goal || undefined,
    },
  };
}

export function validateLogin(input: { email: string; password: string }): {
  errors: FieldErrors;
  firstError?: string;
  email: string;
} {
  const errors: FieldErrors = {};
  const email = input.email.trim();
  if (!z.email().safeParse(email).success) errors.email = 'Enter a valid email address.';
  if (!input.password) errors.password = 'Enter your password.';
  const firstError = Object.values(errors)[0];
  return { errors, firstError, email };
}

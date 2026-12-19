export const passwordHint = 'Use 8 or more characters with uppercase, lowercase and a number.';

export function isStrongPassword(value: string) {
    return value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value);
}

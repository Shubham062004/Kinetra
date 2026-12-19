const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');

export const config = {
    apiUrl: apiUrl && /^https?:\/\//.test(apiUrl) ? apiUrl : undefined,
};

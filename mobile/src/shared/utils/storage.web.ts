export const storage = {
  async setItem(key: string, value: string) {
    window.localStorage.setItem(key, value);
  },
  async getItem(key: string) {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(key);
  },
  async removeItem(key: string) {
    window.localStorage.removeItem(key);
  },
};

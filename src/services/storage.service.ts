import * as SecureStore from 'expo-secure-store';

const KEYS = {
  API_KEY: 'ltd_api_key',
  USER_ROLE: 'ltd_user_role',
  STUDENT_DATA: 'ltd_student_data',
} as const;

export const StorageService = {
  async setApiKey(key: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.API_KEY, key);
  },

  async getApiKey(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.API_KEY);
  },

  async deleteApiKey(): Promise<void> {
    await SecureStore.deleteItemAsync(KEYS.API_KEY);
  },

  async setUserRole(role: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.USER_ROLE, role);
  },

  async getUserRole(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.USER_ROLE);
  },

  async deleteUserRole(): Promise<void> {
    await SecureStore.deleteItemAsync(KEYS.USER_ROLE);
  },

  async setStudentData(data: object): Promise<void> {
    await SecureStore.setItemAsync(KEYS.STUDENT_DATA, JSON.stringify(data));
  },

  async getStudentData<T>(): Promise<T | null> {
    const raw = await SecureStore.getItemAsync(KEYS.STUDENT_DATA);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  async deleteStudentData(): Promise<void> {
    await SecureStore.deleteItemAsync(KEYS.STUDENT_DATA);
  },

  async clearAll(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(KEYS.API_KEY),
      SecureStore.deleteItemAsync(KEYS.USER_ROLE),
      SecureStore.deleteItemAsync(KEYS.STUDENT_DATA),
    ]);
  },
};

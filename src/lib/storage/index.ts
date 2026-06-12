/**
 * Storage Abstraction Layer
 *
 * Uses AsyncStorage for persistent native storage.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  async getString(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },

  async set(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // Storage error
    }
  },

  async delete(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // noop
    }
  },

  async getBoolean(key: string): Promise<boolean> {
    const value = await this.getString(key);
    return value === 'true';
  },

  async setBoolean(key: string, value: boolean): Promise<void> {
    await this.set(key, String(value));
  },

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch {
      // noop
    }
  },
};

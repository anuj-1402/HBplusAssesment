import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY environment variables.'
  );
}

// SecureStore limits values to 2048 bytes on iOS/Android; chunk large OAuth sessions safely.
const SECURE_STORE_CHUNK_SIZE = 1800;

function sanitizeKey(key: string): string {
  return key.replace(/[^a-zA-Z0-9._-]/g, '_');
}

const chunkedSecureStore = {
  async getItem(key: string): Promise<string | null> {
    const safeKey = sanitizeKey(key);
    const countRaw = await SecureStore.getItemAsync(`${safeKey}__chunks`);

    if (!countRaw) {
      return SecureStore.getItemAsync(safeKey);
    }

    const count = Number.parseInt(countRaw, 10);
    if (!Number.isFinite(count) || count <= 0) {
      return null;
    }

    const chunks = await Promise.all(
      Array.from({ length: count }, (_, index) =>
        SecureStore.getItemAsync(`${safeKey}__chunk_${index}`)
      )
    );

    if (chunks.some((chunk) => chunk === null)) {
      return null;
    }

    return chunks.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    const safeKey = sanitizeKey(key);
    const prevCountRaw = await SecureStore.getItemAsync(`${safeKey}__chunks`);
    const prevCount = prevCountRaw ? Number.parseInt(prevCountRaw, 10) : 0;

    const totalChunks = Math.max(1, Math.ceil(value.length / SECURE_STORE_CHUNK_SIZE));

    await Promise.all(
      Array.from({ length: totalChunks }, (_, index) => {
        const start = index * SECURE_STORE_CHUNK_SIZE;
        const chunk = value.slice(start, start + SECURE_STORE_CHUNK_SIZE);
        return SecureStore.setItemAsync(`${safeKey}__chunk_${index}`, chunk);
      })
    );

    await SecureStore.setItemAsync(`${safeKey}__chunks`, String(totalChunks));
    await SecureStore.deleteItemAsync(safeKey);

    if (Number.isFinite(prevCount) && prevCount > totalChunks) {
      await Promise.all(
        Array.from({ length: prevCount - totalChunks }, (_, offset) =>
          SecureStore.deleteItemAsync(`${safeKey}__chunk_${totalChunks + offset}`)
        )
      );
    }
  },

  async removeItem(key: string): Promise<void> {
    const safeKey = sanitizeKey(key);
    const countRaw = await SecureStore.getItemAsync(`${safeKey}__chunks`);
    const count = countRaw ? Number.parseInt(countRaw, 10) : 0;

    if (Number.isFinite(count) && count > 0) {
      await Promise.all(
        Array.from({ length: count }, (_, index) =>
          SecureStore.deleteItemAsync(`${safeKey}__chunk_${index}`)
        )
      );
    }

    await SecureStore.deleteItemAsync(`${safeKey}__chunks`);
    await SecureStore.deleteItemAsync(safeKey);
  },
};

const webStorage = {
  getItem(key: string): string | null {
    if (typeof window === 'undefined') {
      return null;
    }
    return window.localStorage.getItem(key);
  },
  setItem(key: string, value: string): void {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, value);
    }
  },
  removeItem(key: string): void {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(key);
    }
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: Platform.OS === 'web' ? webStorage : chunkedSecureStore,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
    flowType: 'pkce',
  },
});

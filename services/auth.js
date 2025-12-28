import AsyncStorage from '@react-native-async-storage/async-storage';
import { authenticate } from './odooApi';

const SESSION_KEY = 'odoo_session';

export async function login(login, password) {
  try {
    const session = await authenticate(login, password);
    if (session && session.uid) {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return { success: true };
    }
    return { success: false, message: 'Credenciales incorrectas' };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

export async function getSession() {
  const session = await AsyncStorage.getItem(SESSION_KEY);
  return session ? JSON.parse(session) : null;
}

export async function clearSession() {
  await AsyncStorage.removeItem(SESSION_KEY);
}

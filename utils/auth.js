import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// Get backend URL from environment variables - NO FALLBACK IN CODE
const BASE_URL = Constants.expoConfig?.extra?.backendUrl;

// Validate that the backend URL is available
if (!BASE_URL) {
  console.error('BACKEND_URL environment variable is not set!');
}

export const getAuthToken = async () => {
  try {
    return await AsyncStorage.getItem('auth-token');
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

export const setAuthToken = async (token) => {
  try {
    await AsyncStorage.setItem('auth-token', token);
    return true;
  } catch (error) {
    console.error('Error setting auth token:', error);
    return false;
  }
};

export const fetchAuthenticatedUser = async () => {
  const token = await getAuthToken();
  if (!token) return null;

  try {
    if (!BASE_URL) {
      throw new Error('Backend server is not configured');
    }
    
    const response = await fetch(`${BASE_URL}/getuser`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      await logoutUser();
      return null;
    }

    const data = await response.json();
    if (data.success) {
      return data.user;
    } else {
      await logoutUser();
      return null;
    }
  } catch (error) {
    console.error('Auth fetch error:', error);
    await logoutUser();
    return null;
  }
};

export const logoutUser = async () => {
  try {
    await AsyncStorage.removeItem('auth-token');
    return true;
  } catch (error) {
    console.error('Logout failed:', error);
    return false;
  }
};
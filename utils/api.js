import Constants from 'expo-constants';

// Get backend URL from environment variables - NO FALLBACK IN CODE
const BASE_URL = Constants.expoConfig?.extra?.backendUrl;

// Validate that the backend URL is available
if (!BASE_URL) {
  console.error('BACKEND_URL environment variable is not set!');
  // You might want to throw an error or show a user-friendly message
}

export const getAllProducts = async () => {
  try {
    if (!BASE_URL) {
      throw new Error('Backend server is not configured');
    }
    
    const response = await fetch(`${BASE_URL}/allproducts`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch products:", error);
    throw error;
  }
};

export const loginUser = async (credentials) => {
  try {
    if (!BASE_URL) {
      throw new Error('Backend server is not configured');
    }
    
    const response = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Login failed:", error);
    throw error;
  }
};
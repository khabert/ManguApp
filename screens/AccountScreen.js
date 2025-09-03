import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { getAuthToken, fetchAuthenticatedUser, logoutUser } from '../utils/auth'; // ✅ Import logoutUser
import Constants from 'expo-constants';

// Get backend URL from environment variables
const BASE_URL = Constants.expoConfig?.extra?.backendUrl;

const AccountScreen = ({ onUserDataUpdate }) => {
  const navigation = useNavigation();
  const [state, setState] = useState("Login");
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: ""
  });
  const [isChecked, setIsChecked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      const user = await fetchAuthenticatedUser();
      if (user) {
        setUserData(user);
        if (onUserDataUpdate) {
          onUserDataUpdate(user);
        }
      }
    };
    checkAuth();
  }, []);

  const changeHandler = (name, value) => {
    setFormData({...formData, [name]: value});
  };

  const login = async () => {
    if (!formData.email || !formData.password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        }),
      });

      const responseData = await response.json();

      if (responseData.success) {
        await AsyncStorage.setItem('auth-token', responseData.token);
        const user = await fetchAuthenticatedUser();
        if (user) {
          setUserData(user);
          if (onUserDataUpdate) {
            onUserDataUpdate(user);
          }
          navigation.navigate('Home');
        }
      } else {
        if (responseData.errors?.includes("wrong Email Id")) {
          Alert.alert(
            "Account Not Found", 
            "No account found with this email. Would you like to sign up instead?",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Sign Up", onPress: () => setState("Sign Up") }
            ]
          );
        } else {
          Alert.alert("Error", responseData.errors || "Login failed");
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert("Error", "An error occurred during login");
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async () => {
    if (!formData.username || !formData.email || !formData.password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (!isChecked) {
      Alert.alert("Error", "Please agree to the terms of use & privacy policy");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/signup`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password
        }),
      });

      const responseData = await response.json();

      if (responseData.success) {
        await AsyncStorage.setItem('auth-token', responseData.token);
        const user = await fetchAuthenticatedUser();
        if (user) {
          setUserData(user);
          if (onUserDataUpdate) {
            onUserDataUpdate(user);
          }
          navigation.navigate('Home');
        }
      } else {
        Alert.alert("Error", responseData.errors || "Signup failed");
      }
    } catch (error) {
      console.error('Signup error:', error);
      Alert.alert("Error", "An error occurred during signup");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => { // ✅ Fixed name
    const success = await logoutUser(); // ✅ Call actual logout function
    if (success) {
      setUserData(null);
      if (onUserDataUpdate) {
        onUserDataUpdate(null);
      }
      setFormData({ username: "", password: "", email: "" });
      navigation.navigate('Home');
    } else {
      Alert.alert("Error", "Failed to logout. Please try again.");
    }
  };

  if (userData) {
    return (
      <View style={styles.container}>
        <View style={styles.profileContainer}>
          <Text style={styles.welcomeText}>Welcome back, {userData.name}!</Text>
          <Text style={styles.emailText}>{userData.email}</Text>
          
          <TouchableOpacity 
            style={styles.logoutButton} 
            onPress={handleLogout} // ✅ Correct function
          >
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.formContainer}>
          <Text style={styles.title}>{state}</Text>
          
          <View style={styles.inputContainer}>
            {state === "Sign Up" && (
              <TextInput
                style={styles.input}
                placeholder="Enter Your Name"
                value={formData.username}
                onChangeText={(text) => changeHandler('username', text)}
              />
            )}
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              value={formData.email}
              onChangeText={(text) => changeHandler('email', text)}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={formData.password}
              onChangeText={(text) => changeHandler('password', text)}
              secureTextEntry
            />
          </View>

          {isLoading ? (
            <ActivityIndicator size="large" color="#27ae60" style={styles.loading} />
          ) : (
            <TouchableOpacity 
              style={styles.button} 
              onPress={state === "Login" ? login : signup}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
          )}

          <View style={styles.switchContainer}>
            <Text style={styles.switchText}>
              {state === "Sign Up" 
                ? "Already have an account? " 
                : "Create an account? "}
              <Text 
                style={styles.switchLink}
                onPress={() => setState(state === "Login" ? "Sign Up" : "Login")}
              >
                {state === "Sign Up" ? "Login here" : "Click here"}
              </Text>
            </Text>
          </View>

          {state === "Sign Up" && (
            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                style={[styles.checkbox, isChecked && styles.checked]}
                onPress={() => setIsChecked(!isChecked)}
              >
                {isChecked && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
              <Text style={styles.agreeText}>
                By continuing, I agree to the terms of use & privacy policy.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  profileContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#27ae60',
    marginBottom: 10,
  },
  emailText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  logoutButton: {
    backgroundColor: '#e74c3c',
    padding: 15,
    borderRadius: 5,
    width: '80%',
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#27ae60',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    height: 50,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#27ae60',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loading: {
    marginBottom: 20,
  },
  switchContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  switchText: {
    color: '#666',
  },
  switchLink: {
    color: '#27ae60',
    fontWeight: 'bold',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checked: {
    backgroundColor: '#27ae60',
    borderColor: '#27ae60',
  },
  checkmark: {
    color: '#fff',
    fontSize: 12,
  },
  agreeText: {
    color: '#666',
    flex: 1,
  },
});

export default AccountScreen;
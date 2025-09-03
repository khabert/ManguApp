// App.js
import { enableScreens } from 'react-native-screens';
enableScreens();
import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Image, Platform, StatusBar, Text, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { fetchAuthenticatedUser } from './utils/auth';
import { CartProvider } from './contexts/CartContext';
import CartBadge from './components/CartBadge';
import HomeScreen from './screens/HomeScreen';
import CategoriesScreen from './screens/CategoriesScreen';
import CartScreen from './screens/CartScreen';
import AccountScreen from './screens/AccountScreen';
import ProductDetailsScreen from './screens/ProductDetailsScreen';
import CheckoutScreen from './screens/CheckoutScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

function CategoriesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="CategoriesMain" component={CategoriesScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

function CartStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Cart" component={CartScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

export default function App() {
  const [userData, setUserData] = useState(null);
  const [locationPermission, setLocationPermission] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const user = await fetchAuthenticatedUser();
      if (user) {
        setUserData(user);
      }
    };
    checkAuth();

    // Request location permission
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        setLocationPermission(status === 'granted');
        
        if (status !== 'granted') {
          Alert.alert(
            'Location Permission',
            'This app needs location access to calculate delivery fees accurately.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Location.getForegroundPermissionsAsync() }
            ]
          );
        }
      } catch (error) {
        console.error('Error requesting location permission:', error);
      }
    })();
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <CartProvider>
          <StatusBar backgroundColor="#fff" barStyle="dark-content" />
          <NavigationContainer>
            <Tab.Navigator
              screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                  let iconSource;
                  switch (route.name) {
                    case 'Home':
                      iconSource = require('./assets/home.png');
                      break;
                    case 'Categories':
                      iconSource = require('./assets/category.webp');
                      break;
                    case 'CartStack':
                      iconSource = require('./assets/cart.png');
                      break;
                    case 'Account':
                      iconSource = require('./assets/account.png');
                      break;
                  }

                  return (
                    <Image
                      source={iconSource}
                      style={{
                        width: size,
                        height: size,
                        tintColor: null,
                        marginBottom: -5,
                      }}
                      resizeMode="contain"
                    />
                  );
                },
                tabBarActiveTintColor: '#27ae60',
                tabBarInactiveTintColor: 'gray',
                tabBarStyle: {
                  height: Platform.OS === 'ios' ? 90 : 70,
                  paddingBottom: Platform.OS === 'ios' ? 30 : 10,
                  paddingTop: 10,
                  backgroundColor: '#fff',
                  borderTopWidth: 0,
                  elevation: 10,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: -5 },
                  shadowOpacity: 0.1,
                  shadowRadius: 10,
                  position: 'relative',
                },
                tabBarItemStyle: {
                  height: 50,
                },
                tabBarLabelStyle: {
                  fontSize: 12,
                  marginBottom: Platform.OS === 'ios' ? 0 : 5,
                },
                headerShown: false,
              })}
            >
              <Tab.Screen name="Home" component={HomeStack} options={{ tabBarLabel: 'Home' }} />
              <Tab.Screen name="Categories" component={CategoriesStack} options={{ tabBarLabel: 'Categories' }} />
              <Tab.Screen
                name="CartStack"
                component={CartStack}
                options={{
                  tabBarLabel: 'Cart',
                  tabBarIcon: ({ color, size }) => (
                    <View>
                      <Image
                        source={require('./assets/cart.png')}
                        style={{
                          width: size,
                          height: size,
                          tintColor: null,
                          marginBottom: -5,
                        }}
                        resizeMode="contain"
                      />
                      <CartBadge />
                    </View>
                  ),
                }}
              />
              <Tab.Screen 
                name="Account" 
                children={() => <AccountScreen onUserDataUpdate={setUserData} />}
                options={{ 
                  tabBarLabel: userData ? userData.name || 'Account' : 'Account'
                }} 
              />
            </Tab.Navigator>
          </NavigationContainer>
        </CartProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
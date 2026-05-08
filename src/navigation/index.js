import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { useAuth } from '../context/AuthContext';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import ActivitiesScreen from '../screens/ActivitiesScreen';
import HistoryScreen from '../screens/HistoryScreen';
import AddActivityScreen from '../screens/AddActivityScreen';
import EditActivityScreen from '../screens/EditActivityScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#0D0D1A',
        borderTopColor: 'rgba(255,255,255,0.08)',
        borderTopWidth: 0.5,
        height: 70,
        paddingBottom: 10,
      },
      tabBarActiveTintColor: '#6366F1',
      tabBarInactiveTintColor: 'rgba(255,255,255,0.35)',
      tabBarLabelStyle: { fontSize: 10, fontWeight: '600', letterSpacing: 0.5 },
      tabBarIcon: ({ focused }) => (
        <Text style={{ fontSize: 20 }}>
          {route.name === 'Home' ? '🌤️' : route.name === 'Aktivitas' ? '⚡' : '📋'}
        </Text>
      ),
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Aktivitas" component={ActivitiesScreen} />
    <Tab.Screen name="Riwayat" component={HistoryScreen} />
  </Tab.Navigator>
);

export default function Navigation() {
  const { user, loading } = useAuth();
  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="AddActivity" component={AddActivityScreen} />
            <Stack.Screen name="EditActivity" component={EditActivityScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
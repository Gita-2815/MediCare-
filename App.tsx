import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged, User } from 'firebase/auth';
import { FIREBASE_AUTH } from './FirebaseConfig';
import Login from './app/screens/Login';
import Register from './app/screens/Register';
import Home from './app/screens/Home';
import Detail from './app/screens/Detail';
import { MedicareColors, MedicareSpacing, MedicareTypography } from './app/theme/medicareTheme';
import { AuthStackParamList, InsideStackParamList } from './app/types/navigation';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const InsideStack = createNativeStackNavigator<InsideStackParamList>();

const InsideStackScreen = () => {
  return (
    <InsideStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: MedicareColors.surface,
        },
        headerTintColor: MedicareColors.primary,
        headerTitleStyle: {
          color: MedicareColors.textPrimary,
          fontWeight: '700',
        },
        headerShadowVisible: true,
      }}
    >
      <InsideStack.Screen
        name="home"
        component={Home}
        options={{ title: 'Portal MediCare+' }}
      />
      <InsideStack.Screen
        name="detail"
        component={Detail}
        options={{ title: 'Detail Klinis & Sesi' }}
      />
    </InsideStack.Navigator>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(FIREBASE_AUTH, (authenticatedUser) => {
      setUser(authenticatedUser);
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  if (initializing) {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" backgroundColor={MedicareColors.background} />
        <View style={styles.loadingScreen}>
          <ActivityIndicator size="large" color={MedicareColors.primary} />
          <Text style={[MedicareTypography.bodySmall, styles.loadingText]}>
            Memuat sesi MediCare+...
          </Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor={MedicareColors.background} />
      <NavigationContainer>
        {user ? (
          <InsideStackScreen />
        ) : (
          <AuthStack.Navigator screenOptions={{ headerShown: false }}>
            <AuthStack.Screen name="Login" component={Login} />
            <AuthStack.Screen name="Register" component={Register} />
          </AuthStack.Navigator>
        )}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: MedicareColors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: MedicareSpacing.md,
  },
  loadingText: {
    color: MedicareColors.textSecondary,
  },
});

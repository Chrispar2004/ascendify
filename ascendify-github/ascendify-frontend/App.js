import { useRef, useEffect } from 'react';
import { Animated } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts, Rajdhani_700Bold, Rajdhani_600SemiBold } from '@expo-google-fonts/rajdhani';
import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold } from '@expo-google-fonts/nunito';
import { Audiowide_400Regular } from '@expo-google-fonts/audiowide';
import { Orbitron_700Bold, Orbitron_900Black } from '@expo-google-fonts/orbitron';
import * as Notifications from 'expo-notifications';
import * as ExpoSplashScreen from 'expo-splash-screen';
import { UserProvider } from './context/UserContext';
import { LanguageProvider } from './context/LanguageContext';
import { useLanguage } from './context/LanguageContext';
import {
  requestPermissions,
  scheduleAllNotifications,
  handleNotificationResponse,
} from './services/notifications';

import MySplashScreen    from './screens/SplashScreen';
import WelcomeScreen  from './screens/WelcomeScreen';
import LoginScreen    from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import AvatarScreen   from './screens/AvatarScreen';
import HomeScreen     from './screens/HomeScreen';
import ProfileScreen  from './screens/ProfileScreen';
import StatsScreen    from './screens/StatsScreen';
import CategoryScreen from './screens/CategoryScreen';
import BadgesScreen   from './screens/BadgesScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';

ExpoSplashScreen.preventAutoHideAsync();

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

const AppTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0f0f1a',
    card:       '#1e1e2e',
    border:     '#2e2e4e',
    text:       '#ffffff',
  },
};

function AnimatedTabIcon({ name, color, size, focused }) {
  const scaleAnim = useRef(new Animated.Value(focused ? 1.2 : 1)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue:         focused ? 1.2 : 1,
      friction:        5,
      tension:         100,
      useNativeDriver: true,
    }).start();
  }, [focused]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Ionicons name={name} size={size} color={color}/>
    </Animated.View>
  );
}

function TabNavigator() {
  const insets = useSafeAreaInsets();
  const { t }  = useLanguage();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown:             false,
        lazy:                    false,
        tabBarStyle:             {
          backgroundColor: '#1e1e2e',
          borderTopColor:  '#2e2e4e',
          height:          60 + insets.bottom,
          paddingBottom:   insets.bottom,
          paddingTop:      8,
        },
        tabBarActiveTintColor:   '#7c3aed',
        tabBarInactiveTintColor: '#9ca3af',
      }}
      detachInactiveScreens={false}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <AnimatedTabIcon name={focused ? 'home' : 'home-outline'} color={color} size={size} focused={focused}/>
          ),
        }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{
          tabBarLabel: 'Stats',
          tabBarIcon: ({ color, size, focused }) => (
            <AnimatedTabIcon name={focused ? 'bar-chart' : 'bar-chart-outline'} color={color} size={size} focused={focused}/>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <AnimatedTabIcon name={focused ? 'person' : 'person-outline'} color={color} size={size} focused={focused}/>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { language } = useLanguage();
  const navigationRef = useRef(null);

  const [fontsLoaded] = useFonts({
    Rajdhani_700Bold,
    Rajdhani_600SemiBold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Audiowide_400Regular,
    Orbitron_700Bold,
    Orbitron_900Black,
  });

  useEffect(() => {
    if (fontsLoaded) {
      ExpoSplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  useEffect(() => {
    setupNotifications();
  }, [language]);

  const setupNotifications = async () => {
    const granted = await requestPermissions();
    if (granted) {
      await scheduleAllNotifications(language);
    }
  };

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      if (navigationRef.current) {
        handleNotificationResponse(response, navigationRef.current);
      }
    });
    return () => subscription.remove();
  }, []);

  if (!fontsLoaded) return null;

  return (
    <NavigationContainer theme={AppTheme} ref={navigationRef}>
      <Stack.Navigator
        initialRouteName="Splash"
        detachInactiveScreens={false}
        screenOptions={{
          headerShown:       false,
          contentStyle:      { backgroundColor: '#0f0f1a' },
          animation:         'slide_from_right',
          animationDuration: 300,
          gestureEnabled:    false,
        }}
      >
        <Stack.Screen name="Splash"         component={MySplashScreen}       options={{ animation: 'none' }}/>
        <Stack.Screen name="Welcome"        component={WelcomeScreen}        options={{ animation: 'fade', animationDuration: 200 }}/>
        <Stack.Screen name="Login"          component={LoginScreen}/>
        <Stack.Screen name="Register"       component={RegisterScreen}/>
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen}/>
        <Stack.Screen name="Avatar"         component={AvatarScreen}/>
        <Stack.Screen name="Tabs"           component={TabNavigator}/>
        <Stack.Screen name="Category"       component={CategoryScreen}       options={{ animation: 'slide_from_right', animationDuration: 500 }}/>
        <Stack.Screen name="Badges"         component={BadgesScreen}         options={{ animation: 'fade', animationDuration: 200 }}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <UserProvider>
        <AppNavigator/>
      </UserProvider>
    </LanguageProvider>
  );
}
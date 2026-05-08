import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, ActivityIndicator } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { colors, typography } from './src/theme';

import LoginScreen from './src/screens/auth/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import AgendaScreen from './src/screens/AgendaScreen';
import PatientsScreen from './src/screens/PatientsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabIcon({ emoji, focused }) {
  return <Text style={{ fontSize: focused ? 22 : 19, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>;
}

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{
      headerStyle: { backgroundColor: colors.white, elevation: 0, shadowOpacity: 0, borderBottomWidth: 1, borderBottomColor: colors.border },
      headerTitleStyle: { fontSize: typography.lg, fontWeight: '700', color: colors.text },
      tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border, paddingBottom: 8, paddingTop: 6, height: 60 },
      tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.mutedLight,
      tabBarLabelStyle: { fontSize: typography.xs, fontWeight: '600', marginTop: 2 },
    }}>
      <Tab.Screen name="HomeTab" component={DashboardScreen} options={{ title: 'Dashboard', tabBarLabel: 'Início', tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} /> }} />
      <Tab.Screen name="AgendaTab" component={AgendaScreen} options={{ title: 'Agenda', tabBarLabel: 'Agenda', tabBarIcon: ({ focused }) => <TabIcon emoji="📅" focused={focused} /> }} />
      <Tab.Screen name="PatientsTab" component={PatientsScreen} options={{ title: 'Pacientes', tabBarLabel: 'Pacientes', tabBarIcon: ({ focused }) => <TabIcon emoji="👥" focused={focused} /> }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Perfil', tabBarLabel: 'Perfil', tabBarIcon: ({ focused }) => <TabIcon emoji="👤" focused={focused} /> }} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { clinic, loading } = useAuth();
  if (loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}><ActivityIndicator size="large" color={colors.primary} /></View>;
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {clinic ? <Stack.Screen name="Main" component={MainTabs} /> : <Stack.Screen name="Login" component={LoginScreen} />}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

import '@/i18n';

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { GlobalErrorBanner } from '@/components/ui/error-banner';
import { AuthProvider, useAuth } from '@/context/auth-context';

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

function RootNavigator() {
  const { user, isLoading } = useAuth();
  const colorScheme = useColorScheme();

  if (isLoading) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <GlobalErrorBanner />
      {/*
        Stack.Protected (not a plain conditional child) is what actually
        stops a direct/deep link into a protected group's URL from
        rendering — and thus from running its screens' data-fetching
        effects — before a valid session exists. A guard turning false
        while its group is on screen redirects away automatically.
      */}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={user?.role === 'student'}>
          <Stack.Screen name="(student)" />
        </Stack.Protected>
        <Stack.Protected guard={user?.role === 'admin'}>
          <Stack.Screen name="(admin)" />
        </Stack.Protected>
        <Stack.Protected guard={user?.role === 'client'}>
          <Stack.Screen name="(client)" />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}

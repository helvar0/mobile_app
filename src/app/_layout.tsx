import { DefaultTheme, router, Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { HeaderIconButton } from '@/components/header-icon-button';
import { Colors } from '@/constants/theme';
import { SessionProvider, useSession } from '@/features/auth/session-context';

void SplashScreen.preventAutoHideAsync();

/** Light-only navigation theme using the EasyMarket palette. */
const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
    card: Colors.backgroundElement,
    text: Colors.text,
    border: Colors.border,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={navigationTheme}>
      <SessionProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </SessionProvider>
    </ThemeProvider>
  );
}

/**
 * Which screens exist depends on the session, so there is no manual redirecting:
 * signed out → login; must change password → change-password; otherwise → the app.
 */
function RootNavigator() {
  const { state } = useSession();
  const loading = state.status === 'loading';
  const signedIn = state.status === 'signedIn';
  const mustChangePassword = signedIn && state.session.requiresPasswordChange;

  useEffect(() => {
    if (!loading) SplashScreen.hide();
  }, [loading]);

  // Keep the splash screen up while the stored session is read from secure storage.
  if (loading) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={signedIn && !mustChangePassword}>
        <Stack.Screen name="index" />
      </Stack.Protected>
      <Stack.Protected guard={mustChangePassword}>
        <Stack.Screen name="change-password" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" />
        <Stack.Screen
          name="recover-password"
          options={{
            headerShown: true,
            title: 'Recuperar contraseña',
            headerTitleAlign: 'center',
            headerTitleStyle: { color: Colors.text, fontSize: 17, fontWeight: '600' },
            headerShadowVisible: false,
            headerStyle: { backgroundColor: Colors.background },
            headerBackVisible: false,
            headerLeft: () => (
              <HeaderIconButton
                icon={{ ios: 'chevron.left', android: 'arrow_back' }}
                label="Volver"
                fallback="‹"
                onPress={() => router.back()}
              />
            ),
          }}
        />
        <Stack.Screen name="signup" options={{ presentation: 'modal' }} />
      </Stack.Protected>
    </Stack>
  );
}

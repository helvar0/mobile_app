import { router, Stack } from 'expo-router';

import { HeaderIconButton } from '@/components/header-icon-button';
import { Colors } from '@/constants/theme';
import { SignupProvider } from '@/features/auth/signup-context';

const closeButton = () => (
  <HeaderIconButton
    icon={{ ios: 'xmark', android: 'close' }}
    label="Cancelar registro"
    fallback="✕"
    onPress={() => router.back()}
  />
);

const backButton = () => (
  <HeaderIconButton
    icon={{ ios: 'chevron.left', android: 'arrow_back' }}
    label="Volver al paso anterior"
    fallback="‹"
    onPress={() => router.back()}
  />
);

/**
 * Native version of front_pwa's SignupPage (ValidateUserData → InfoDataForm → PasswordForm).
 * Each step is its own screen, so the system back gesture moves between steps.
 */
export default function SignupLayout() {
  return (
    <SignupProvider>
      <Stack
        screenOptions={{
          title: 'Crear cuenta',
          headerTitleAlign: 'center',
          headerTitleStyle: { color: Colors.text, fontSize: 17, fontWeight: '600' },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors.background },
          // Same round button on both platforms instead of the default arrow / "< Atrás".
          headerBackVisible: false,
          headerLeft: backButton,
        }}>
        <Stack.Screen name="index" options={{ headerLeft: closeButton }} />
        <Stack.Screen name="personal" />
        <Stack.Screen name="password" />
        {/* The account exists at this point: no going back into the form. */}
        <Stack.Screen name="done" options={{ headerShown: false, gestureEnabled: false }} />
      </Stack>
    </SignupProvider>
  );
}

import { Link } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View, type TextInput } from 'react-native';

import { ErrorBanner } from '@/components/error-banner';
import { FormScreen } from '@/components/form-screen';
import { PrimaryButton } from '@/components/primary-button';
import { TextField } from '@/components/text-field';
import { Palette, Spacing, useThemeColors } from '@/constants/theme';
import { useSession } from '@/features/auth/session-context';
import { emailValidationRegex, passwordValidationRegex } from '@/features/auth/validation';
import { ApiError } from '@/lib/api';

/**
 * Native version of front_pwa's LoginPage → LoginTabPage → FormLoginPage.
 * Navigation after success is handled by the Stack.Protected guards in _layout.tsx.
 */
export default function LoginScreen() {
  const colors = useThemeColors();
  const { signIn } = useSession();
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordValid = passwordValidationRegex.test(password);
  const canSubmit = identity.trim().length > 0 && passwordValid && !submitting;
  const passwordError =
    passwordTouched && password.length > 0 && !passwordValid ? 'Formato incorrecto' : null;

  const onSubmit = async () => {
    if (!canSubmit) return;
    setError(null);
    setSubmitting(true);
    try {
      await signIn(identity, password);
      // On success this screen unmounts (guard flips), so no state update after it.
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Ha ocurrido un error en la petición');
      setSubmitting(false);
    }
  };

  return (
    <FormScreen>
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText} accessibilityElementsHidden importantForAccessibility="no">
            EM
          </Text>
        </View>
        <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
          Bienvenido
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Inicia sesión en tu cuenta
        </Text>
      </View>

      <ErrorBanner message={error} />

      <TextField
        label="Email o usuario"
        value={identity}
        onChangeText={setIdentity}
        placeholder="tu@email.com"
        keyboardType="email-address"
        textContentType="username"
        autoComplete="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
        editable={!submitting}
      />

      <TextField
        ref={passwordRef}
        label="Contraseña"
        secure
        value={password}
        onChangeText={setPassword}
        onBlur={() => setPasswordTouched(true)}
        error={passwordError}
        textContentType="password"
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
        editable={!submitting}
      />

      <Link
        href={{
          pathname: '/recover-password',
          params: emailValidationRegex.test(identity.trim()) ? { email: identity.trim() } : {},
        }}
        asChild>
        <Pressable accessibilityRole="link" hitSlop={8} style={styles.forgot} disabled={submitting}>
          <Text style={[styles.forgotText, { color: colors.link }]}>¿Olvidaste tu contraseña?</Text>
        </Pressable>
      </Link>

      <PrimaryButton
        title="Iniciar sesión"
        onPress={onSubmit}
        disabled={!canSubmit}
        loading={submitting}
      />

      <View style={styles.signupRow}>
        <Text style={[styles.signupText, { color: colors.textSecondary }]}>¿No tienes cuenta?</Text>
        <Link href="/signup" asChild>
          <Pressable accessibilityRole="link" hitSlop={8} disabled={submitting}>
            <Text style={[styles.signupLink, { color: colors.link }]}>Regístrate</Text>
          </Pressable>
        </Link>
      </View>

      <Text style={[styles.terms, { color: colors.textSecondary }]}>
        Al continuar aceptas nuestros Términos y Condiciones
      </Text>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: Spacing.two, marginBottom: Spacing.three },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.orange400,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  logoText: { color: Palette.white, fontSize: 26, fontWeight: '800' },
  title: { fontSize: 30, fontWeight: '700' },
  subtitle: { fontSize: 16 },
  terms: { fontSize: 13, textAlign: 'center', marginTop: Spacing.two },
  forgot: { alignSelf: 'flex-end' },
  signupRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.one, marginTop: Spacing.two },
  signupText: { fontSize: 15 },
  signupLink: { fontSize: 15, fontWeight: '700' },
  forgotText: { fontSize: 14, fontWeight: '600' },
});

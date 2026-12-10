import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ErrorBanner } from '@/components/error-banner';
import { FormScreen } from '@/components/form-screen';
import { PrimaryButton } from '@/components/primary-button';
import { TextField } from '@/components/text-field';
import { Radius, Spacing, useThemeColors } from '@/constants/theme';
import { recoverPassword } from '@/features/auth/auth-api';
import { emailValidationRegex } from '@/features/auth/validation';
import { ApiError } from '@/lib/api';

/**
 * Native version of front_pwa's RecoveryFormLogin. The backend emails a temporary password
 * and flags the account, so the next login lands on change-password automatically.
 */
export default function RecoverPasswordScreen() {
  const colors = useThemeColors();
  const params = useLocalSearchParams<{ email?: string }>();

  const [email, setEmail] = useState(() =>
    params.email && emailValidationRegex.test(params.email) ? params.email : ''
  );
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const trimmed = email.trim();
  const valid = emailValidationRegex.test(trimmed);
  const emailError = touched && trimmed.length > 0 && !valid ? 'El email ingresado es incorrecto' : null;

  const onSubmit = async () => {
    if (!valid || submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      await recoverPassword(trimmed);
      setSentTo(trimmed);
    } catch (e) {
      // A 404 arrives already translated to "No encontramos una cuenta con ese email." (src/lib/api.ts).
      setError(e instanceof ApiError ? e.message : 'Ha ocurrido un error en la petición');
    } finally {
      setSubmitting(false);
    }
  };

  if (sentTo) {
    return (
      <FormScreen withHeader>
        <View style={[styles.successCard, { backgroundColor: colors.backgroundElement, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
            Revisa tu correo
          </Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Enviamos una contraseña provisional a{' '}
            <Text style={{ color: colors.text, fontWeight: '600' }}>{sentTo}</Text>. Úsala para
            iniciar sesión; después te pediremos crear una nueva.
          </Text>
        </View>
        <PrimaryButton title="Volver al inicio de sesión" onPress={() => router.back()} />
      </FormScreen>
    );
  }

  return (
    <FormScreen withHeader>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        Ingresa el email de tu cuenta y te enviaremos una contraseña provisional.
      </Text>

      <ErrorBanner message={error} />

      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        onBlur={() => setTouched(true)}
        error={emailError}
        placeholder="tu@email.com"
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        returnKeyType="send"
        onSubmitEditing={onSubmit}
        editable={!submitting}
        autoFocus
      />

      <PrimaryButton
        title="Enviar"
        onPress={onSubmit}
        disabled={!valid}
        loading={submitting}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  successCard: {
    borderWidth: 1,
    borderRadius: Radius.field,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  title: { fontSize: 24, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 22 },
});

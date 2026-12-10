import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ErrorBanner } from '@/components/error-banner';
import { FormScreen } from '@/components/form-screen';
import { PasswordRules } from '@/components/password-rules';
import { PrimaryButton } from '@/components/primary-button';
import { TextField } from '@/components/text-field';
import { Spacing, useThemeColors } from '@/constants/theme';
import { useSession } from '@/features/auth/session-context';
import { passwordValidationRegex } from '@/features/auth/validation';
import { ApiError } from '@/lib/api';

/**
 * Shown when login returns `requiresPasswordChange: true` (e.g. after password recovery).
 * The Stack.Protected guard in _layout.tsx keeps the user here until it succeeds.
 */
export default function ChangePasswordScreen() {
  const colors = useThemeColors();
  const { changePassword, signOut } = useSession();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const newValid = passwordValidationRegex.test(newPassword);
  const matches = newPassword === confirmPassword;
  const canSubmit = currentPassword.length > 0 && newValid && matches && !submitting;

  const onSubmit = async () => {
    if (!canSubmit) return;
    setError(null);
    setSubmitting(true);
    try {
      await changePassword(currentPassword, newPassword);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Ha ocurrido un error en la petición');
      setSubmitting(false);
    }
  };

  return (
    <FormScreen>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
          Cambia tu contraseña
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Por seguridad, crea una contraseña nueva antes de continuar.
        </Text>
      </View>

      <ErrorBanner message={error} />

      <TextField
        label="Contraseña actual"
        secure
        value={currentPassword}
        onChangeText={setCurrentPassword}
        textContentType="password"
        autoComplete="current-password"
        editable={!submitting}
      />
      <TextField
        label="Nueva contraseña"
        secure
        value={newPassword}
        onChangeText={setNewPassword}
        textContentType="newPassword"
        autoComplete="new-password"
        editable={!submitting}
      />

      <PasswordRules password={newPassword} />

      <TextField
        label="Confirmar contraseña"
        secure
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        error={confirmPassword.length > 0 && !matches ? 'Las contraseñas no coinciden' : null}
        textContentType="newPassword"
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
        editable={!submitting}
      />

      <PrimaryButton
        title="Guardar contraseña"
        onPress={onSubmit}
        disabled={!canSubmit}
        loading={submitting}
      />

      <Pressable onPress={signOut} accessibilityRole="button" style={styles.secondary}>
        <Text style={[styles.secondaryText, { color: colors.link }]}>Cerrar sesión</Text>
      </Pressable>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  header: { gap: Spacing.two, marginBottom: Spacing.two },
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 16, lineHeight: 22 },
  secondary: { alignSelf: 'center', padding: Spacing.two },
  secondaryText: { fontSize: 16, fontWeight: '600' },
});

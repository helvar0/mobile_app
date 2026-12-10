import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';

import { ErrorBanner } from '@/components/error-banner';
import { FormScreen } from '@/components/form-screen';
import { PasswordRules } from '@/components/password-rules';
import { PrimaryButton } from '@/components/primary-button';
import { StepHeader } from '@/components/step-header';
import { TextField } from '@/components/text-field';
import { register } from '@/features/auth/auth-api';
import { toIsoDate, useSignup } from '@/features/auth/signup-context';
import { passwordValidationRegex } from '@/features/auth/validation';
import { ApiError } from '@/lib/api';
import { SIGNUP_COUNTRY } from '@/lib/config';

/** Step 3 (web: PasswordForm): password, then creates the account. */
export default function SignupPasswordScreen() {
  const { data } = useSignup();
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = passwordValidationRegex.test(password);
  const matches = password === confirm;
  const canSubmit = valid && matches && !submitting;

  const onSubmit = async () => {
    // Steps 1–2 guarantee these; guard anyway in case the screen was opened directly.
    if (!canSubmit || !data.fechaNacimiento || !data.genero) return;
    setError(null);
    setSubmitting(true);
    try {
      await register({
        email: data.email,
        username: data.username,
        nombre: data.nombre,
        apellido: data.apellido,
        fecha_nacimiento: toIsoDate(data.fechaNacimiento),
        genero: data.genero,
        terminos_aceptados: data.terminosAceptados,
        id_pais: SIGNUP_COUNTRY,
        password,
      });
      router.replace({ pathname: '/signup/done', params: { email: data.email } });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Ha ocurrido un error en la petición');
      setSubmitting(false);
    }
  };

  return (
    <FormScreen withHeader>
      <StepHeader step={3} total={3} title="Crea tu contraseña" />

      <ErrorBanner message={error} />

      <TextField
        label="Contraseña"
        secure
        value={password}
        onChangeText={setPassword}
        textContentType="newPassword"
        autoComplete="new-password"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmRef.current?.focus()}
        editable={!submitting}
      />

      <PasswordRules password={password} />

      <TextField
        ref={confirmRef}
        label="Confirmar contraseña"
        secure
        value={confirm}
        onChangeText={setConfirm}
        error={confirm.length > 0 && !matches ? 'Las contraseñas no coinciden' : null}
        textContentType="newPassword"
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
        editable={!submitting}
      />

      <PrimaryButton
        title="Registrar mi cuenta"
        onPress={onSubmit}
        disabled={!canSubmit}
        loading={submitting}
      />
    </FormScreen>
  );
}

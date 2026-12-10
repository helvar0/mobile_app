import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';

import { ErrorBanner } from '@/components/error-banner';
import { FormScreen } from '@/components/form-screen';
import { PrimaryButton } from '@/components/primary-button';
import { StepHeader } from '@/components/step-header';
import { TextField } from '@/components/text-field';
import { checkAvailability, type AvailabilityConflicts } from '@/features/auth/auth-api';
import { useSignup } from '@/features/auth/signup-context';
import { emailValidationRegex, usernameValidationRegex } from '@/features/auth/validation';
import { ApiError } from '@/lib/api';

function conflictsFrom(error: ApiError): AvailabilityConflicts | null {
  const data = error.data as { conflicts?: AvailabilityConflicts } | null;
  return error.status === 409 && data?.conflicts ? data.conflicts : null;
}

/** A "taken" error from the backend wins over a local format error. */
function fieldError(options: {
  takenMessage: string | null;
  showFormatError: boolean;
  formatMessage: string;
}): string | null {
  if (options.takenMessage) return options.takenMessage;
  if (options.showFormatError) return options.formatMessage;
  return null;
}

/** Step 1 (web: ValidateUserData): email + username, checked against the backend before continuing. */
export default function SignupAccountScreen() {
  const { data, update } = useSignup();
  const usernameRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [email, setEmail] = useState(data.email);
  const [username, setUsername] = useState(data.username);
  const [touched, setTouched] = useState({ email: false, username: false });
  const [taken, setTaken] = useState<AvailabilityConflicts>({ emailExists: false, usernameExists: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedEmail = email.trim();
  const emailValid = emailValidationRegex.test(trimmedEmail);
  const usernameValid = usernameValidationRegex.test(username);
  const canSubmit = emailValid && usernameValid && !submitting;

  const emailError = fieldError({
    takenMessage: taken.emailExists ? 'Este email ya está registrado.' : null,
    showFormatError: touched.email && trimmedEmail.length > 0 && !emailValid,
    formatMessage: 'El email ingresado no es correcto',
  });
  const usernameError = fieldError({
    takenMessage: taken.usernameExists ? 'Este nombre de usuario ya está en uso.' : null,
    showFormatError: touched.username && username.length > 0 && !usernameValid,
    formatMessage: 'Debe tener entre 5 y 10 caracteres, solo letras y números',
  });

  const onSubmit = async () => {
    if (!canSubmit) return;
    setError(null);
    setSubmitting(true);
    try {
      await checkAvailability(trimmedEmail, username);
      update({ email: trimmedEmail, username });
      router.push('/signup/personal');
    } catch (e) {
      const conflicts = e instanceof ApiError ? conflictsFrom(e) : null;
      if (conflicts) {
        setTaken(conflicts);
      } else {
        setError(e instanceof ApiError ? e.message : 'Ha ocurrido un error en la petición');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormScreen withHeader>
      <StepHeader
        step={1}
        total={3}
        title="Tu cuenta"
        subtitle="Con estos datos iniciarás sesión en EasyMarket."
      />

      <ErrorBanner message={error} />

      <TextField
        label="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setTaken((t) => ({ ...t, emailExists: false }));
        }}
        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
        error={emailError}
        placeholder="tu@email.com"
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => usernameRef.current?.focus()}
        editable={!submitting}
      />

      <TextField
        ref={usernameRef}
        label="Nombre de usuario"
        value={username}
        onChangeText={(text) => {
          setUsername(text);
          setTaken((t) => ({ ...t, usernameExists: false }));
        }}
        onBlur={() => setTouched((t) => ({ ...t, username: true }))}
        error={usernameError}
        placeholder="Entre 5 y 10 letras o números"
        textContentType="username"
        autoComplete="username-new"
        maxLength={10}
        returnKeyType="next"
        onSubmitEditing={onSubmit}
        editable={!submitting}
      />

      <PrimaryButton title="Continuar" onPress={onSubmit} disabled={!canSubmit} loading={submitting} />
    </FormScreen>
  );
}

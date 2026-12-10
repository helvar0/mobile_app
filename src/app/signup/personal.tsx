import { Host, Switch } from '@expo/ui';
import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View, type TextInput } from 'react-native';

import { DateField } from '@/components/date-field';
import { FormScreen } from '@/components/form-screen';
import { OptionGroup } from '@/components/option-group';
import { PrimaryButton } from '@/components/primary-button';
import { StepHeader } from '@/components/step-header';
import { TextField } from '@/components/text-field';
import { Colors, Spacing, useThemeColors } from '@/constants/theme';
import { useSignup, type SignupData } from '@/features/auth/signup-context';

const GENDER_OPTIONS = [
  { value: 'M', label: 'Masculino' },
  { value: 'F', label: 'Femenino' },
  { value: 'O', label: 'Otro' },
  { value: 'N', label: 'Prefiero no decirlo' },
] as const;

const today = new Date();
const oldestBirthDate = new Date(today.getFullYear() - 120, 0, 1);
/** Where the picker opens if nothing was chosen: 25 years ago. */
const defaultBirthDate = new Date(today.getFullYear() - 25, today.getMonth(), today.getDate());

/** Step 2 (web: InfoDataForm). Phone is omitted: the backend's RegisterDto has no phone field. */
export default function SignupPersonalScreen() {
  const colors = useThemeColors();
  const { data, update } = useSignup();
  const apellidoRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [nombre, setNombre] = useState(data.nombre);
  const [apellido, setApellido] = useState(data.apellido);
  const [fechaNacimiento, setFechaNacimiento] = useState<Date | null>(data.fechaNacimiento);
  const [genero, setGenero] = useState<SignupData['genero']>(data.genero);
  const [terminos, setTerminos] = useState(data.terminosAceptados);

  const canContinue =
    nombre.trim().length > 0 &&
    apellido.trim().length > 0 &&
    fechaNacimiento !== null &&
    genero !== null &&
    terminos;

  // Keep entered data if the user goes back to step 1 and returns.
  const save = (patch: Partial<SignupData>) => update(patch);

  const setTerminosValue = (value: boolean) => {
    setTerminos(value);
    save({ terminosAceptados: value });
  };

  const onContinue = () => {
    if (!canContinue) return;
    save({ nombre: nombre.trim(), apellido: apellido.trim() });
    router.push('/signup/password');
  };

  return (
    <FormScreen withHeader>
      <StepHeader step={2} total={3} title="Datos personales" />

      <TextField
        label="Nombre"
        value={nombre}
        onChangeText={setNombre}
        onEndEditing={() => save({ nombre: nombre.trim() })}
        autoCapitalize="words"
        textContentType="givenName"
        autoComplete="name-given"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => apellidoRef.current?.focus()}
      />

      <TextField
        ref={apellidoRef}
        label="Apellido"
        value={apellido}
        onChangeText={setApellido}
        onEndEditing={() => save({ apellido: apellido.trim() })}
        autoCapitalize="words"
        textContentType="familyName"
        autoComplete="name-family"
        returnKeyType="done"
      />

      <DateField
        label="Fecha de nacimiento"
        value={fechaNacimiento}
        onChange={(date) => {
          setFechaNacimiento(date);
          save({ fechaNacimiento: date });
        }}
        initialDate={defaultBirthDate}
        maximumDate={today}
        minimumDate={oldestBirthDate}
      />

      <OptionGroup
        label="Género"
        options={GENDER_OPTIONS}
        value={genero}
        onChange={(value) => {
          setGenero(value);
          save({ genero: value });
        }}
      />

      <View style={[styles.terms, { borderColor: colors.border, backgroundColor: colors.backgroundElement }]}>
        {/* Label and switch are siblings (not nested) so a tap is handled exactly once. */}
        <Pressable
          style={styles.termsLabel}
          onPress={() => setTerminosValue(!terminos)}
          accessibilityRole="switch"
          accessibilityState={{ checked: terminos }}>
          <Text style={[styles.termsText, { color: colors.text }]}>
            Acepto los términos y condiciones
          </Text>
        </Pressable>
        <Host matchContents colorScheme="light" seedColor={Colors.primary}>
          {/* No `label`: with a label, Android routes taps through a row modifier that doesn't update. */}
          <Switch value={terminos} onValueChange={setTerminosValue} />
        </Host>
      </View>
      {!terminos ? (
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          Debes aceptar los términos y condiciones para continuar.
        </Text>
      ) : null}

      <PrimaryButton title="Continuar" onPress={onContinue} disabled={!canContinue} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  terms: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  termsLabel: { flex: 1, paddingVertical: Spacing.two },
  termsText: { fontSize: 15 },
  hint: { fontSize: 13, marginTop: -Spacing.two },
});

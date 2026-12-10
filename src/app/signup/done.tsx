import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { FormScreen } from '@/components/form-screen';
import { PrimaryButton } from '@/components/primary-button';
import { Palette, Radius, Spacing, useThemeColors } from '@/constants/theme';

/** Account created but inactive until the emailed link is opened. */
export default function SignupDoneScreen() {
  const colors = useThemeColors();
  const { email } = useLocalSearchParams<{ email?: string }>();

  return (
    <FormScreen>
      <View style={styles.badge} accessibilityElementsHidden importantForAccessibility="no">
        <Text style={styles.badgeText}>✓</Text>
      </View>
      <View style={[styles.card, { backgroundColor: colors.backgroundElement, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
          ¡Cuenta creada!
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Enviamos un enlace de activación a{' '}
          {email ? <Text style={{ color: colors.text, fontWeight: '600' }}>{email}</Text> : 'tu correo'}.
          Ábrelo para activar tu cuenta y luego inicia sesión.
        </Text>
      </View>
      <PrimaryButton title="Ir a iniciar sesión" onPress={() => router.dismissTo('/login')} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.green700,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  badgeText: { color: Palette.white, fontSize: 36, fontWeight: '700' },
  card: { borderWidth: 1, borderRadius: Radius.field, padding: Spacing.four, gap: Spacing.two },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  body: { fontSize: 16, lineHeight: 22, textAlign: 'center' },
});

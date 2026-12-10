import { StyleSheet, Text, View } from 'react-native';

import { Spacing, useThemeColors } from '@/constants/theme';
import { passwordRules } from '@/features/auth/validation';

/** Live checklist of the password requirements. */
export function PasswordRules({ password }: { password: string }) {
  const colors = useThemeColors();

  return (
    <View style={styles.rules} accessibilityLabel="Requisitos de la contraseña">
      {passwordRules.map((rule) => {
        const ok = rule.test(password);
        return (
          <Text
            key={rule.label}
            style={{ color: ok ? colors.primary : colors.textSecondary }}
            accessibilityLabel={`${rule.label}: ${ok ? 'cumplido' : 'pendiente'}`}>
            {ok ? '✓' : '•'} {rule.label}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rules: { gap: Spacing.one },
});

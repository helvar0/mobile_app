import { StyleSheet, Text, View } from 'react-native';

import { Spacing, useThemeColors } from '@/constants/theme';

type StepHeaderProps = { step: number; total: number; title: string; subtitle?: string };

/** "Paso 2 de 3" + progress bar + title, for multi-step forms. */
export function StepHeader({ step, total, title, subtitle }: StepHeaderProps) {
  const colors = useThemeColors();

  return (
    <View style={styles.container}>
      <Text style={[styles.step, { color: colors.primary }]}>
        Paso {step} de {total}
      </Text>
      <View
        style={[styles.track, { backgroundColor: colors.border }]}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: total, now: step }}>
        <View
          style={[styles.fill, { backgroundColor: colors.primary, width: `${(step / total) * 100}%` }]}
        />
      </View>
      <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.two, marginBottom: Spacing.two },
  step: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
  title: { fontSize: 26, fontWeight: '700', marginTop: Spacing.one },
  subtitle: { fontSize: 15, lineHeight: 21 },
});

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, useThemeColors } from '@/constants/theme';

type Option<T extends string> = { value: T; label: string };

type OptionGroupProps<T extends string> = {
  label: string;
  options: readonly Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
};

/** Single-choice group laid out as a two-column grid of selectable chips. */
export function OptionGroup<T extends string>({ label, options, value, onChange }: OptionGroupProps<T>) {
  const colors = useThemeColors();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[
                styles.option,
                {
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: colors.backgroundElement,
                },
                selected && styles.optionSelected,
              ]}>
              <Text
                style={[
                  styles.optionText,
                  { color: selected ? colors.primary : colors.text },
                  selected && styles.optionTextSelected,
                ]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.one + Spacing.half },
  label: { fontSize: 14, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  option: {
    flexBasis: '48%',
    flexGrow: 1,
    borderWidth: 1.5,
    borderRadius: Radius.field,
    paddingVertical: 12,
    paddingHorizontal: Spacing.two,
    alignItems: 'center',
  },
  optionSelected: { borderWidth: 2 },
  optionText: { fontSize: 15 },
  optionTextSelected: { fontWeight: '600' },
});

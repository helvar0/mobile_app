import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useThemeColors } from '@/constants/theme';

type HeaderIconButtonProps = {
  /** SF Symbol on iOS, Material Symbol on Android. */
  icon: SymbolViewProps['name'];
  /** Shown if the symbol can't render; also the accessibility label. */
  label: string;
  fallback: string;
  onPress: () => void;
};

/** Soft circular icon button for navigation headers (close, back, …). */
export function HeaderIconButton({ icon, label, fallback, onPress }: HeaderIconButtonProps) {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.backgroundElement, borderColor: colors.border },
        pressed && styles.pressed,
      ]}>
      <SymbolView
        name={icon}
        size={18}
        tintColor={colors.text}
        weight="semibold"
        fallback={<Text style={[styles.fallback, { color: colors.text }]}>{fallback}</Text>}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6, transform: [{ scale: 0.94 }] },
  fallback: { fontSize: 16, fontWeight: '600' },
});

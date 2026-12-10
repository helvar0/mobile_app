import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, useThemeColors } from '@/constants/theme';

type DateFieldProps = {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  maximumDate?: Date;
  minimumDate?: Date;
  /** Date the picker opens on when nothing has been chosen yet. */
  initialDate: Date;
  error?: string | null;
};

const formatter = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * Field that opens the native date picker: a wheel below the field on iOS,
 * the Material date dialog on Android.
 */
export function DateField({
  label,
  value,
  onChange,
  maximumDate,
  minimumDate,
  initialDate,
  error,
}: DateFieldProps) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);

  const borderColor = error ? colors.danger : open ? colors.primary : colors.border;

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatter.format(value) : 'sin seleccionar'}`}
        style={[styles.field, { borderColor, backgroundColor: colors.backgroundElement }]}>
        <Text style={[styles.value, { color: value ? colors.text : colors.textSecondary }]}>
          {value ? formatter.format(value) : 'Selecciona una fecha'}
        </Text>
      </Pressable>

      {open && (
        <DateTimePicker
          value={value ?? initialDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          presentation="dialog"
          locale="es_ES"
          accentColor={colors.primary}
          themeVariant="light"
          {...(maximumDate ? { maximumDate } : {})}
          {...(minimumDate ? { minimumDate } : {})}
          positiveButton={{ label: 'Aceptar' }}
          negativeButton={{ label: 'Cancelar' }}
          onValueChange={(_event, date) => {
            onChange(date);
            // Android's dialog must be unmounted after a choice; the iOS wheel stays open.
            if (Platform.OS !== 'ios') setOpen(false);
          }}
          onDismiss={() => setOpen(false)}
        />
      )}

      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.one + Spacing.half },
  label: { fontSize: 14, fontWeight: '600' },
  field: {
    borderWidth: 1.5,
    borderRadius: Radius.field,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
  },
  value: { fontSize: 16 },
  error: { fontSize: 13 },
});

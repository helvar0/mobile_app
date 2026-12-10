import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing, useThemeColors } from '@/constants/theme';

type FormScreenProps = Readonly<{
  children: ReactNode;
  /**
   * The screen has a navigation header: the header already covers the status bar, and the
   * form starts at the top instead of being centred (multi-step flows like signup).
   */
  withHeader?: boolean;
}>;

/** Safe-area + keyboard-aware scrolling container for auth forms. */
export function FormScreen({ children, withHeader = false }: FormScreenProps) {
  const colors = useThemeColors();

  return (
    <SafeAreaView
      edges={withHeader ? ['bottom', 'left', 'right'] : ['top', 'bottom', 'left', 'right']}
      style={[styles.flex, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, withHeader && styles.scrollContentTop]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive">
          <View style={styles.content}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.four,
  },
  scrollContentTop: { justifyContent: 'flex-start', paddingTop: Spacing.three },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    gap: Spacing.three,
  },
});

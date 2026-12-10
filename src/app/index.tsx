import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing, useThemeColors } from '@/constants/theme';
import { useSession } from '@/features/auth/session-context';

/** Placeholder for front_pwa's /market dashboard (which is also empty on the web today). */
export default function HomeScreen() {
  const colors = useThemeColors();
  const { signOut } = useSession();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
          EasyMarket
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Has iniciado sesión correctamente.
        </Text>
        <Pressable onPress={signOut} accessibilityRole="button" style={styles.signOut}>
          <Text style={[styles.signOutText, { color: colors.link }]}>Cerrar sesión</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three },
  title: { fontSize: 28, fontWeight: '700' },
  body: { fontSize: 16 },
  signOut: { padding: Spacing.two },
  signOutText: { fontSize: 16, fontWeight: '600' },
});

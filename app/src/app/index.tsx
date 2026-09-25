import { SymbolView } from 'expo-symbols';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const DOMAINS = [
  'Cloud Computing',
  'Cybersecurity',
  'Software Engineering',
  'Data Science',
  'Networking',
];

export default function HomeScreen() {
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView type="primarySurface" style={styles.badge}>
          <SymbolView
            tintColor={theme.primary}
            name={{ ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' }}
            size={36}
          />
        </ThemedView>

        <ThemedText type="title" style={styles.title}>
          PCT
        </ThemedText>
        <ThemedText type="subtitle" style={styles.subtitle} themeColor="textSecondary">
          Certification Tracker
        </ThemedText>

        <ThemedText style={styles.description} themeColor="textSecondary">
          Plan and track the professional certifications that grow your career — with roadmaps
          for Cloud Computing, Cybersecurity, Software Engineering, Data Science and Networking.
        </ThemedText>

        <ThemedView style={styles.domainList}>
          {DOMAINS.map((domain) => (
            <ThemedView key={domain} type="primarySurface" style={styles.domainChip}>
              <ThemedText type="small" style={{ color: theme.primary }}>
                {domain}
              </ThemedText>
            </ThemedView>
          ))}
        </ThemedView>

        <ThemedText type="small" themeColor="textSecondary" style={styles.comingSoon}>
          Sign up, the dashboard and the certification catalogue are coming in the next phases.
        </ThemedText>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: Spacing.two,
  },
  description: {
    textAlign: 'center',
    maxWidth: 480,
  },
  domainList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.two,
    marginTop: Spacing.four,
  },
  domainChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
  },
  comingSoon: {
    textAlign: 'center',
    marginTop: Spacing.five,
    maxWidth: 420,
  },
});

import { Link, usePathname } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useLogOutConfirm } from '@/components/ui/confirm-dialog';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import type { NavItem } from './nav-items';

const WIDE_BREAKPOINT = 768;

interface RoleShellProps {
  items: NavItem[];
  children: ReactNode;
}

export function RoleShell({ items, children }: RoleShellProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;

  if (isWide) {
    return (
      <View style={styles.wideContainer}>
        <Sidebar items={items} />
        <View style={styles.wideContent}>{children}</View>
      </View>
    );
  }

  return (
    <View style={styles.narrowContainer}>
      <View style={styles.narrowContent}>{children}</View>
      <BottomBar items={items} />
    </View>
  );
}

function Sidebar({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const theme = useTheme();
  const { askToLogOut, logOutDialog } = useLogOutConfirm();

  return (
    <ThemedView type="backgroundElement" style={styles.sidebar}>
      <ThemedText type="smallBold" style={styles.brand}>
        {t('common.appName')}
      </ThemedText>
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link key={item.key} href={item.href} asChild>
            <Pressable style={styles.sidebarItem}>
              <ThemedView type={active ? 'backgroundSelected' : 'backgroundElement'} style={styles.sidebarRow}>
                <SymbolView tintColor={theme.text} name={item.icon} size={18} />
                <ThemedText themeColor={active ? 'text' : 'textSecondary'}>{t(item.labelKey)}</ThemedText>
              </ThemedView>
            </Pressable>
          </Link>
        );
      })}
      <Pressable style={styles.sidebarItem} onPress={askToLogOut}>
        <ThemedView type="backgroundElement" style={styles.sidebarRow}>
          <SymbolView tintColor={theme.textSecondary} name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }} size={18} />
          <ThemedText themeColor="textSecondary">{t('common.logOut')}</ThemedText>
        </ThemedView>
      </Pressable>
      {logOutDialog}
    </ThemedView>
  );
}

function BottomBar({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const theme = useTheme();
  const { askToLogOut, logOutDialog } = useLogOutConfirm();

  return (
    <SafeAreaView edges={['bottom']}>
      <ThemedView type="backgroundElement" style={styles.bottomBar}>
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.key} href={item.href} asChild>
              <Pressable style={styles.bottomBarItem} accessibilityLabel={t(item.labelKey)}>
                <SymbolView tintColor={active ? theme.primary : theme.textSecondary} name={item.icon} size={22} />
                <ThemedText type="small" numberOfLines={1} style={[styles.bottomBarLabel, { color: active ? theme.primary : theme.textSecondary }]}>
                  {t(item.labelKey)}
                </ThemedText>
              </Pressable>
            </Link>
          );
        })}
        <Pressable
          style={styles.bottomBarItem}
          onPress={askToLogOut}
          accessibilityRole="button"
          accessibilityLabel={t('common.logOut')}>
          <SymbolView tintColor={theme.textSecondary} name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }} size={22} />
          <ThemedText type="small" numberOfLines={1} style={[styles.bottomBarLabel, { color: theme.textSecondary }]}>
            {t('common.logOut')}
          </ThemedText>
        </Pressable>
        {logOutDialog}
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wideContainer: { flex: 1, flexDirection: 'row' },
  wideContent: { flex: 1 },
  sidebar: { width: 220, paddingVertical: Spacing.four, paddingHorizontal: Spacing.three, gap: Spacing.one },
  brand: { marginBottom: Spacing.three, marginHorizontal: Spacing.two },
  sidebarItem: { borderRadius: Spacing.two },
  sidebarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    borderRadius: Spacing.two,
  },
  narrowContainer: { flex: 1 },
  narrowContent: { flex: 1 },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.two,
  },
  bottomBarItem: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: Spacing.one },
  bottomBarLabel: { fontSize: 11, lineHeight: 14, textAlign: 'center' },
});

import { useCallback, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// A small "Are you sure?" window. Built with <Modal> instead of Alert.alert
// because Alert shows no buttons on the web version of the app.
export function ConfirmDialog({ visible, title, message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      {/* Tapping the dark area outside the box counts as "Cancel". */}
      <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel={t('common.cancel')}>
        {/* Stops taps inside the box from reaching the backdrop. */}
        <Pressable onPress={() => {}} accessible={false} style={styles.boxWrapper}>
          <ThemedView style={styles.box} accessibilityViewIsModal accessibilityRole="alert">
            <ThemedText type="smallBold" style={styles.title}>
              {title}
            </ThemedText>
            <ThemedText themeColor="textSecondary">{message}</ThemedText>
            <View style={styles.actions}>
              <Pressable
                onPress={onCancel}
                accessibilityRole="button"
                style={[styles.button, { backgroundColor: theme.backgroundSelected }]}>
                <ThemedText type="smallBold">{t('common.cancel')}</ThemedText>
              </Pressable>
              <Pressable
                onPress={onConfirm}
                accessibilityRole="button"
                style={[styles.button, { backgroundColor: theme.primary }]}>
                <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
                  {confirmLabel}
                </ThemedText>
              </Pressable>
            </View>
          </ThemedView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// Every "Log out" button uses this, so they all ask the same question.
// Usage: const { askToLogOut, logOutDialog } = useLogOutConfirm();
//        <Pressable onPress={askToLogOut}> ... </Pressable>  {logOutDialog}
export function useLogOutConfirm(): { askToLogOut: () => void; logOutDialog: ReactNode } {
  const { t } = useTranslation();
  const { logOut } = useAuth();
  const [visible, setVisible] = useState(false);

  const askToLogOut = useCallback(() => setVisible(true), []);

  const logOutDialog = (
    <ConfirmDialog
      visible={visible}
      title={t('common.logOutConfirmTitle')}
      message={t('common.logOutConfirmMessage')}
      confirmLabel={t('common.logOut')}
      onCancel={() => setVisible(false)}
      onConfirm={() => {
        setVisible(false);
        void logOut();
      }}
    />
  );

  return { askToLogOut, logOutDialog };
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  boxWrapper: { width: '100%', maxWidth: 360 },
  box: { borderRadius: Spacing.three, padding: Spacing.four, gap: Spacing.three },
  title: { fontSize: 18 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.two, flexWrap: 'wrap' },
  button: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    minHeight: 44,
    justifyContent: 'center',
  },
});

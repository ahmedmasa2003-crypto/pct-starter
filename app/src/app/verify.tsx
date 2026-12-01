import { useLocalSearchParams } from 'expo-router';

import { VerifyCertificateScreen } from '@/components/certificate/verify-certificate-screen';
import { useAuth } from '@/context/auth-context';

// PUBLIC page (no login needed, outside the role groups) — e.g. for an
// employer, linked from the login page. Back goes to the screen that opened
// it (?back=), else to the login page when signed out, or home when signed in.
export default function PublicVerifyCertificateScreen() {
  const { back } = useLocalSearchParams<{ back?: string }>();
  const { user } = useAuth();
  const backTo = typeof back === 'string' && back.startsWith('/(') ? back : user ? '/' : '/(auth)';
  return <VerifyCertificateScreen backTo={backTo} />;
}

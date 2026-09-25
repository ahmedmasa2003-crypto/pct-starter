import { Slot } from 'expo-router';

import { RoleShell } from '@/components/nav/role-shell';
import { clientNavItems } from '@/components/nav/nav-items';

export default function ClientLayout() {
  return (
    <RoleShell items={clientNavItems}>
      <Slot />
    </RoleShell>
  );
}

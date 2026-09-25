import { Slot } from 'expo-router';

import { RoleShell } from '@/components/nav/role-shell';
import { adminNavItems } from '@/components/nav/nav-items';

export default function AdminLayout() {
  return (
    <RoleShell items={adminNavItems}>
      <Slot />
    </RoleShell>
  );
}

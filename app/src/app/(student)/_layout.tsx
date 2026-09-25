import { Slot } from 'expo-router';

import { RoleShell } from '@/components/nav/role-shell';
import { studentNavItems } from '@/components/nav/nav-items';

export default function StudentLayout() {
  return (
    <RoleShell items={studentNavItems}>
      <Slot />
    </RoleShell>
  );
}

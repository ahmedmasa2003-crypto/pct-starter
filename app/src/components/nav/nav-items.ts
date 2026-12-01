import type { Href } from 'expo-router';
import type { AndroidSymbol, SFSymbol } from 'expo-symbols';

export interface NavItem {
  key: string;
  href: Href;
  labelKey: string;
  icon: { ios: SFSymbol; android: AndroidSymbol; web: AndroidSymbol };
}

export const studentNavItems: NavItem[] = [
  { key: 'dashboard', href: '/(student)', labelKey: 'nav.dashboard', icon: { ios: 'square.grid.2x2', android: 'dashboard', web: 'dashboard' } },
  { key: 'roadmaps', href: '/(student)/roadmaps', labelKey: 'nav.roadmaps', icon: { ios: 'map', android: 'map', web: 'map' } },
  { key: 'catalogue', href: '/(student)/catalogue', labelKey: 'nav.catalogue', icon: { ios: 'list.bullet', android: 'list', web: 'list' } },
  { key: 'blueprints', href: '/(student)/blueprints', labelKey: 'nav.blueprints', icon: { ios: 'star', android: 'star', web: 'star' } },
  { key: 'profile', href: '/(student)/profile', labelKey: 'nav.profile', icon: { ios: 'person.crop.circle', android: 'person', web: 'person' } },
];

export const adminNavItems: NavItem[] = [
  { key: 'dashboard', href: '/(admin)', labelKey: 'nav.dashboard', icon: { ios: 'square.grid.2x2', android: 'dashboard', web: 'dashboard' } },
  { key: 'certifications', href: '/(admin)/certifications', labelKey: 'nav.certifications', icon: { ios: 'doc.text', android: 'description', web: 'description' } },
  { key: 'roadmaps', href: '/(admin)/roadmaps', labelKey: 'nav.roadmaps', icon: { ios: 'map', android: 'map', web: 'map' } },
  { key: 'users', href: '/(admin)/users', labelKey: 'nav.users', icon: { ios: 'person.2', android: 'group', web: 'group' } },
  { key: 'reviews', href: '/(admin)/reviews', labelKey: 'nav.reviews', icon: { ios: 'checkmark.seal', android: 'verified', web: 'verified' } },
  { key: 'verify', href: '/(admin)/verify-certificate', labelKey: 'nav.verify', icon: { ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' } },
  { key: 'blueprints', href: '/(admin)/blueprints', labelKey: 'nav.blueprints', icon: { ios: 'star', android: 'star', web: 'star' } },
];

export const clientNavItems: NavItem[] = [
  { key: 'dashboard', href: '/(client)', labelKey: 'nav.dashboard', icon: { ios: 'square.grid.2x2', android: 'dashboard', web: 'dashboard' } },
  { key: 'students', href: '/(client)/students', labelKey: 'nav.students', icon: { ios: 'person.2', android: 'group', web: 'group' } },
  { key: 'reviews', href: '/(client)/reviews', labelKey: 'nav.reviews', icon: { ios: 'checkmark.seal', android: 'verified', web: 'verified' } },
  { key: 'verify', href: '/(client)/verify-certificate', labelKey: 'nav.verify', icon: { ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' } },
  { key: 'settings', href: '/(client)/settings', labelKey: 'nav.settings', icon: { ios: 'gearshape', android: 'settings', web: 'settings' } },
];

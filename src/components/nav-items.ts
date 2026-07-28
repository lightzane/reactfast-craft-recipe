import {
  LucideChefHat,
  LucideHome,
  LucideInfo,
  LucideListChecks,
  LucideSettings,
} from 'lucide-react';

import { ROUTE_NAMES } from '@/router/constants';

/** Shared between the desktop sidebar and the mobile bottom nav, so both stay in sync. */
export const navItems = [
  { title: 'Home', url: ROUTE_NAMES.home, icon: LucideHome },
  { title: 'Recipes', url: ROUTE_NAMES.recipes, icon: LucideChefHat },
  { title: 'Tasks', url: ROUTE_NAMES.tasks, icon: LucideListChecks },
  { title: 'About', url: ROUTE_NAMES.about, icon: LucideInfo },
  { title: 'Settings', url: ROUTE_NAMES.settings, icon: LucideSettings },
];

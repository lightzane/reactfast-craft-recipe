import { NavLink, useLocation } from 'react-router';

import { navItems } from '@/components/nav-items';
import { cn } from '@/lib/utils';

/** Hidden on desktop where the sidebar handles it. */
export function BottomNav() {
  const location = useLocation();

  function isActive(url: string) {
    return location.pathname.replace(/^\//, '') === url.replace(/^\//, '');
  }

  return (
    <nav className="bg-sidebar fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t pb-[env(safe-area-inset-bottom)] md:hidden">
      {navItems.map((item) => {
        const active = isActive(item.url);
        return (
          <NavLink
            key={item.url}
            to={item.url}
            className={cn(
              'flex flex-1 flex-col items-center gap-0.5 py-2 text-xs',
              active ? 'text-primary dark:text-sidebar-primary' : 'text-muted-foreground'
            )}
          >
            <item.icon className="size-5" />
            <span>{item.title}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

import { Button } from '@/components/ui/button';
import { ROUTE_NAMES } from '@/router/constants';
import { LucideHome, LucideInfo } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';

export default function App() {
  return (
    <>
      <header>Header</header>
      <aside>
        <Button asChild variant="outline" size="icon">
          <NavLink to={ROUTE_NAMES.home}>
            <LucideHome />
          </NavLink>
        </Button>
        <Button asChild variant="outline" size="icon">
          <NavLink to={ROUTE_NAMES.about}>
            <LucideInfo />
          </NavLink>
        </Button>
      </aside>
      <div>
        <Outlet />
      </div>
      <footer>Footer</footer>
    </>
  );
}

import {
  LucideChefHat,
  LucideHome,
  LucideInfo,
  LucideListChecks,
  LucideSettings,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { ROUTE_NAMES } from '@/router/constants';

const navItems = [
  { title: 'Home', url: ROUTE_NAMES.home, icon: LucideHome },
  { title: 'Recipes', url: ROUTE_NAMES.recipes, icon: LucideChefHat },
  { title: 'Tasks', url: ROUTE_NAMES.tasks, icon: LucideListChecks },
  { title: 'About', url: ROUTE_NAMES.about, icon: LucideInfo },
  { title: 'Settings', url: ROUTE_NAMES.settings, icon: LucideSettings },
];

export default function AppSidebar() {
  const location = useLocation();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center justify-between gap-2 px-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-0">
          <span className="overflow-hidden text-lg font-semibold whitespace-nowrap opacity-100 transition-[opacity,width] duration-200 ease-linear group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0">
            Craftory
          </span>
          <SidebarTrigger className="shrink-0" />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    isActive={location.pathname.replace(/^\//, '') === item.url.replace(/^\//, '')}
                  >
                    <NavLink to={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

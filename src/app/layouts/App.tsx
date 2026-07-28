import { Outlet } from 'react-router';

import AppSidebar from '@/components/app-sidebar';
import { BottomNav } from '@/components/bottom-nav';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function App() {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <div className="flex-1 pb-16 md:pb-0">
            <Outlet />
          </div>
          <footer className="text-muted-foreground hidden border-t p-4 text-center text-sm md:block">
            Craftory — a crafting sandbox demo
          </footer>
        </SidebarInset>
        <BottomNav />
      </SidebarProvider>
    </TooltipProvider>
  );
}

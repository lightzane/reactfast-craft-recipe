import { Outlet } from 'react-router';

import AppSidebar from '@/components/app-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function App() {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <div className="flex-1">
            <Outlet />
          </div>
          <footer className="text-muted-foreground border-t p-4 text-center text-sm">
            Craftory — a crafting sandbox demo
          </footer>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

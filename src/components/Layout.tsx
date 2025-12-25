import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { AppHeader } from '@/components/AppHeader';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { DashboardStats } from '@/types/api';
import { useIsMobile } from '@/hooks/use-mobile';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const [alertsCount, setAlertsCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const fetchAlertsCount = async () => {
      try {
        const { data } = await api.get<DashboardStats>('/dashboard/stats');
        setAlertsCount(data.cardAlertsActive.total);
      } catch (error) {
        console.error('Erro ao carregar contagem de alertas:', error);
      }
    };

    fetchAlertsCount();
    
    // Atualizar a cada 60 segundos
    const interval = setInterval(fetchAlertsCount, 60000);
    
    // Listener para evento customizado de atualização de alertas
    const handleAlertsUpdate = () => {
      fetchAlertsCount();
    };
    
    window.addEventListener('alertsUpdated', handleAlertsUpdate);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('alertsUpdated', handleAlertsUpdate);
    };
  }, []);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        {!isMobile && <AppSidebar />}
        <div className="flex-1 flex flex-col">
          <AppHeader 
            alertsCount={alertsCount} 
            onMenuClick={() => setMobileMenuOpen(true)}
            isMobile={isMobile}
          />
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
        {isMobile && (
          <AppSidebar 
            open={mobileMenuOpen} 
            onOpenChange={setMobileMenuOpen}
          />
        )}
      </div>
    </SidebarProvider>
  );
};

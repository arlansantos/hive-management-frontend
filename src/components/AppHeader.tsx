import { Button } from '@/components/ui/button';
import { useAuth } from '@/stores/authStore';
import { Bell, LogOut, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Alert } from '@/types/api';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/pt-br';
import { getAlertSeverityLabel } from '@/lib/enums';

dayjs.extend(relativeTime);
dayjs.locale('pt-br');

interface AppHeaderProps {
  alertsCount?: number;
  onMenuClick?: () => void;
  isMobile?: boolean;
}

export const AppHeader = ({ alertsCount = 0, onMenuClick, isMobile = false }: AppHeaderProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      logout();
      toast.success('Logout realizado com sucesso');
      navigate('/login');
    } catch (error) {
      logout();
      navigate('/login');
    }
  };

  const loadRecentAlerts = async () => {
    setLoadingAlerts(true);
    try {
      const { data } = await api.get('/alerts', {
        params: {
          status: 'NEW',
          limit: 5,
          orderBy: 'createdAt',
          orderDirection: 'DESC',
        },
      });
      setRecentAlerts(data.data || []);
    } catch (error) {
      console.error('Erro ao carregar alertas recentes:', error);
    } finally {
      setLoadingAlerts(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'text-destructive';
      case 'WARNING':
        return 'text-yellow-600 dark:text-yellow-500';
      case 'INFO':
        return 'text-blue-600 dark:text-blue-500';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <header className="h-14 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-2 md:gap-4">
        {isMobile && (
          <Button variant="ghost" size="icon" onClick={onMenuClick}>
            <Menu className="h-5 w-5" />
          </Button>
        )}
        <h1 className="text-xs md:text-sm text-muted-foreground truncate">
          Bem-vindo, <span className="font-medium text-foreground">{user?.name}</span>
        </h1>
      </div>
      <div className="flex items-center gap-1 md:gap-2">
        <DropdownMenu onOpenChange={(open) => open && loadRecentAlerts()}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {alertsCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {alertsCount > 9 ? '9+' : alertsCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="px-3 py-2 border-b border-border">
              <p className="text-sm font-semibold">Alertas Recentes</p>
            </div>
            {loadingAlerts ? (
              <div className="px-3 py-4 text-sm text-muted-foreground text-center">
                Carregando...
              </div>
            ) : recentAlerts.length === 0 ? (
              <div className="px-3 py-4 text-sm text-muted-foreground text-center">
                Nenhum alerta novo
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto">
                {recentAlerts.map((alert) => (
                  <DropdownMenuItem
                    key={alert.id}
                    className="px-3 py-3 cursor-pointer focus:bg-accent"
                    onClick={() => navigate('/alerts')}
                  >
                    <div className="flex flex-col gap-1 w-full">
                      <div className="flex items-start gap-2">
                        <span className={`text-xs font-semibold ${getSeverityColor(alert.severity)}`}>
                          {getAlertSeverityLabel(alert.severity)}
                        </span>
                        <span className="text-xs text-muted-foreground ml-auto">
                          {dayjs(alert.createdAt).fromNow()}
                        </span>
                      </div>
                      <p className="text-sm text-foreground line-clamp-2">{alert.message}</p>
                    </div>
                  </DropdownMenuItem>
                ))}
              </div>
            )}
            <div className="px-3 py-2 border-t border-border">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-center"
                onClick={() => navigate('/alerts')}
              >
                Ver todos os alertas
              </Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut className="h-4 w-4 md:mr-2" />
          <span className="hidden md:inline">Sair</span>
        </Button>
      </div>
    </header>
  );
};

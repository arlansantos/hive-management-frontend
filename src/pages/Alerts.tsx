import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Alert, PaginationResponseDto } from '@/types/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination } from '@/components/Pagination';
import { Eye, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { toast } from 'sonner';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/pt-br';
import { getAlertSeverityLabel } from '@/lib/enums';

dayjs.extend(relativeTime);
dayjs.locale('pt-br');

type AlertStatus = 'NEW' | 'ACKNOWLEDGED' | 'RESOLVED';

const Alerts = () => {
  const [currentTab, setCurrentTab] = useState<AlertStatus>('NEW');
  const [alerts, setAlerts] = useState<PaginationResponseDto<Alert>>({
    data: [],
    meta: {
      itemCount: 0,
      totalItems: 0,
      itemsPerPage: 10,
      totalPages: 1,
      currentPage: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    },
  });
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    fetchAlerts();
  }, [currentTab, page, limit]);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<PaginationResponseDto<Alert>>('/alerts', {
        params: {
          status: currentTab,
          page,
          limit,
          orderBy: 'createdAt',
          orderDirection: 'DESC',
        },
      });
      setAlerts(data);
    } catch (error) {
      toast.error('Erro ao carregar alertas');
      console.error('Erro ao carregar alertas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (value: string) => {
    setCurrentTab(value as AlertStatus);
    setPage(1);
  };

  const handleUpdateStatus = async (alertId: string, newStatus: 'ACKNOWLEDGED' | 'RESOLVED') => {
    try {
      await api.patch(`/alerts/${alertId}/status`, { status: newStatus });
      toast.success(
        newStatus === 'ACKNOWLEDGED' ? 'Alerta marcado como lido' : 'Alerta resolvido com sucesso'
      );
      
      // Disparar evento para atualizar o contador de alertas
      window.dispatchEvent(new Event('alertsUpdated'));
      
      fetchAlerts();
    } catch (error) {
      toast.error('Erro ao atualizar status do alerta');
      console.error('Erro ao atualizar status:', error);
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <AlertCircle className="h-5 w-5 text-destructive" />;
      case 'WARNING':
        return <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-500" />;
      case 'INFO':
        return <Info className="h-5 w-5 text-blue-600 dark:text-blue-500" />;
      default:
        return null;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'text-destructive font-semibold';
      case 'WARNING':
        return 'text-yellow-600 dark:text-yellow-500 font-semibold';
      case 'INFO':
        return 'text-blue-600 dark:text-blue-500 font-semibold';
      default:
        return '';
    }
  };

  const getRowClassName = (alert: Alert) => {
    if (currentTab === 'NEW' && alert.status === 'NEW') {
      return '';
    }
    if (alert.status === 'ACKNOWLEDGED') {
      return 'bg-muted/50 opacity-75';
    }
    return '';
  };

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Gerenciamento de Alertas</h1>
        <p className="text-sm md:text-base text-muted-foreground mt-1">
          Visualize e gerencie todos os alertas das suas colmeias
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Alertas</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={currentTab} onValueChange={handleTabChange}>
            <TabsList className="grid w-full grid-cols-3 h-auto">
              <TabsTrigger value="NEW" className="text-xs sm:text-sm py-2">Novos</TabsTrigger>
              <TabsTrigger value="ACKNOWLEDGED" className="text-xs sm:text-sm py-2">Lidos</TabsTrigger>
              <TabsTrigger value="RESOLVED" className="text-xs sm:text-sm py-2">Resolvidos</TabsTrigger>
            </TabsList>

            <TabsContent value={currentTab} className="mt-6">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Carregando alertas...</div>
              ) : alerts.data.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhum alerta {currentTab === 'NEW' ? 'novo' : currentTab === 'ACKNOWLEDGED' ? 'lido' : 'resolvido'} encontrado
                </div>
              ) : (
                <>
                  <div className="rounded-md border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="min-w-[80px] w-[80px] sm:min-w-[100px]">Severidade</TableHead>
                          <TableHead>Mensagem</TableHead>
                          <TableHead className="hidden md:table-cell min-w-[150px]">Data</TableHead>
                          <TableHead className="w-[50px] sm:w-[140px] text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {alerts.data.map((alert) => (
                          <TableRow key={alert.id} className={getRowClassName(alert)}>
                            <TableCell className="py-3">
                              <div className="flex items-center gap-1 sm:gap-2">
                                {getSeverityIcon(alert.severity)}
                                <span className={`${getSeverityColor(alert.severity)} text-xs sm:text-sm`}>{getAlertSeverityLabel(alert.severity)}</span>
                              </div>
                            </TableCell>
                            <TableCell className="py-3">
                              <p className="text-xs sm:text-sm">{alert.message}</p>
                              <span className="md:hidden text-xs text-muted-foreground mt-1 block">
                                {dayjs(alert.createdAt).fromNow()}
                              </span>
                            </TableCell>
                            <TableCell className="hidden md:table-cell py-3">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-sm">{dayjs(alert.createdAt).format('DD/MM/YYYY HH:mm')}</span>
                                <span className="text-xs text-muted-foreground">
                                  {dayjs(alert.createdAt).fromNow()}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="text-right py-3">
                              <div className="flex justify-end gap-1">
                                {alert.status === 'NEW' && (
                                  <>
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="h-8 w-8"
                                      onClick={() => handleUpdateStatus(alert.id, 'ACKNOWLEDGED')}
                                      title="Marcar como Lida"
                                    >
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="default"
                                      size="icon"
                                      className="h-8 w-8"
                                      onClick={() => handleUpdateStatus(alert.id, 'RESOLVED')}
                                      title="Resolver"
                                    >
                                      <CheckCircle className="h-4 w-4" />
                                    </Button>
                                  </>
                                )}
                                {alert.status === 'ACKNOWLEDGED' && (
                                  <Button
                                    variant="default"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleUpdateStatus(alert.id, 'RESOLVED')}
                                    title="Resolver"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="mt-4">
                    <Pagination
                      meta={alerts.meta}
                      onPageChange={(newPage) => setPage(newPage)}
                      onLimitChange={(newLimit) => {
                        setLimit(newLimit);
                        setPage(1);
                      }}
                    />
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Alerts;

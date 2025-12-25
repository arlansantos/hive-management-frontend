import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Hexagon, AlertTriangle, Activity, TrendingUp, Package } from 'lucide-react';
import { api } from '@/lib/api';
import { Apiary, PaginationResponseDto, DashboardStats } from '@/types/api';
import { toast } from 'sonner';
import dayjs from '@/lib/dayjs';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const Dashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [apiaries, setApiaries] = useState<Apiary[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [apiariesRes, statsRes] = await Promise.all([
        api.get<PaginationResponseDto<Apiary>>('/apiaries/user?limit=5'),
        api.get<DashboardStats>('/dashboard/stats'),
      ]);
      setApiaries(apiariesRes.data.data);
      setStats(statsRes.data);
    } catch (error: any) {
      toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-sm md:text-base text-muted-foreground">
          Visão geral do seu sistema de gestão de colmeias
        </p>
      </div>

      <div className="grid gap-3 md:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Alertas Ativos */}
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas Ativos</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.cardAlertsActive.total || 0}</div>
                <div className="mt-3 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-destructive">Críticos</span>
                    <span className="font-medium text-destructive">{stats?.cardAlertsActive.critical || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-yellow-600 dark:text-yellow-500">Avisos</span>
                    <span className="font-medium text-yellow-600 dark:text-yellow-500">{stats?.cardAlertsActive.warning || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-600 dark:text-blue-400">Informativos</span>
                    <span className="font-medium text-blue-600 dark:text-blue-400">{stats?.cardAlertsActive.info || 0}</span>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Card 2: Status das Colmeias */}
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status das Colmeias</CardTitle>
            <Hexagon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.cardHives.total || 0} <span className="text-sm font-normal text-muted-foreground">Colmeias</span></div>
                <div className="mt-3 space-y-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-green-600 dark:text-green-400">Saudáveis</span>
                      <span className="font-medium">{stats?.cardHives.healthy || 0}</span>
                    </div>
                    <Progress value={stats?.cardHives.total ? (stats.cardHives.healthy / stats.cardHives.total) * 100 : 0} className="h-1" />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-yellow-600 dark:text-yellow-500">Em Alerta</span>
                    <span className="font-medium">{stats?.cardHives.alertCount || 0}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Offline</span>
                    <span className="font-medium">{stats?.cardHives.offline || 0}</span>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Card 3: Produção */}
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Colheitas (Últimos 30d)</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.cardHarvests.honey || 0} <span className="text-sm font-normal text-muted-foreground">kg</span></div>
                <p className="text-xs text-muted-foreground mt-1">Mel Coletado</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Cera Coletada</span>
                  <span className="font-medium">{stats?.cardHarvests.wax || 0} kg</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Card 4: Resumo da Operação */}
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resumo da Operação</CardTitle>
            <Package className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.cardApiariesActive || 0} <span className="text-sm font-normal text-muted-foreground">Apiários</span></div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Manejos (Últimos 15d)</span>
                  <span className="font-medium">{stats?.cardManagements.countLastDays || 0}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Seus Apiários</CardTitle>
            <Button asChild size="sm">
              <Link to="/apiaries">Ver todos</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : apiaries.length > 0 ? (
            <div className="space-y-3">
              {apiaries.map((apiary) => (
                <Link
                  key={apiary.id}
                  to={`/apiaries/${apiary.id}`}
                  className="block p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{apiary.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Criado em {dayjs(apiary.createdAt).format('DD/MM/YYYY')}
                      </p>
                    </div>
                    <Hexagon className="h-5 w-5 text-primary" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Hexagon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum apiário cadastrado ainda</p>
              <Button asChild className="mt-4">
                <Link to="/apiaries">Criar seu primeiro apiário</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;

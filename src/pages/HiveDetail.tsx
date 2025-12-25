import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { Hive } from '@/types/api';
import { toast } from 'sonner';
import { SensorsDashboard } from '@/components/hive/SensorsDashboard';
import { ManagementsTab } from '@/components/hive/ManagementsTab';
import { getHiveStatusLabel } from '@/lib/enums';

const HiveDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [hive, setHive] = useState<Hive | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const activeTab = searchParams.get('tab') || 'sensors';

  const handleTabChange = (value: string) => {
    navigate(`/hives/${id}?tab=${value}`);
  };

  useEffect(() => {
    if (id) {
      fetchHive();
    }
  }, [id]);

  const fetchHive = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get<Hive>(`/hives/${id}`);
      setHive(data);
    } catch (error: any) {
      toast.error('Erro ao carregar colmeia');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!hive) {
    return (
      <div className="container mx-auto p-4 md:p-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Colmeia não encontrada</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">{hive.name}</h1>
        <p className="text-sm md:text-base text-muted-foreground">
          Status: <span className="font-medium">{getHiveStatusLabel(hive.status)}</span>
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="sensors">Sensores</TabsTrigger>
          <TabsTrigger value="managements">Manejos</TabsTrigger>
        </TabsList>
        <TabsContent value="sensors" className="mt-6">
          <SensorsDashboard hiveId={id!} hiveName={hive.name} />
        </TabsContent>
        <TabsContent value="managements" className="mt-6">
          <ManagementsTab hiveId={id!} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HiveDetail;

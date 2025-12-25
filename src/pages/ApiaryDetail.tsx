import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { Apiary } from '@/types/api';
import { toast } from 'sonner';
import { HivesTab } from '@/components/apiary/HivesTab';
import { HarvestsTab } from '@/components/apiary/HarvestsTab';

const ApiaryDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [apiary, setApiary] = useState<Apiary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const activeTab = searchParams.get('tab') || 'hives';

  const handleTabChange = (value: string) => {
    navigate(`/apiaries/${id}?tab=${value}`);
  };

  useEffect(() => {
    if (id) {
      fetchApiary();
    }
  }, [id]);

  const fetchApiary = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get<Apiary>(`/apiaries/${id}`);
      setApiary(data);
    } catch (error: any) {
      toast.error('Erro ao carregar apiário');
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

  if (!apiary) {
    return (
      <div className="container mx-auto p-4 md:p-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Apiário não encontrado</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">{apiary.name}</h1>
        <p className="text-sm md:text-base text-muted-foreground">Gerencie colmeias e colheitas deste apiário</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="hives">Colmeias</TabsTrigger>
          <TabsTrigger value="harvests">Colheitas</TabsTrigger>
        </TabsList>
        <TabsContent value="hives" className="mt-6">
          <HivesTab apiaryId={id!} />
        </TabsContent>
        <TabsContent value="harvests" className="mt-6">
          <HarvestsTab apiaryId={id!} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ApiaryDetail;

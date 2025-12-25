import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { SensorReadingHistoryItem, SensorReadingLatest } from '@/types/api';
import { toast } from 'sonner';
import dayjs from '@/lib/dayjs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Thermometer, Droplets, Weight, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CopyHiveIdButton } from './CopyHiveIdButton';

interface SensorsDashboardProps {
  hiveId: string;
  hiveName?: string;
}

export const SensorsDashboard = ({ hiveId, hiveName }: SensorsDashboardProps) => {
  const [readings, setReadings] = useState<SensorReadingHistoryItem[]>([]);
  const [latestReading, setLatestReading] = useState<SensorReadingLatest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fromDate, setFromDate] = useState<Date>(dayjs().subtract(7, 'day').toDate());
  const [toDate, setToDate] = useState<Date>(new Date());

  useEffect(() => {
    fetchReadings();
    fetchLatestReading();
  }, [hiveId, fromDate, toDate]);

  const fetchLatestReading = async () => {
    try {
      const { data } = await api.get<SensorReadingLatest>(`/sensor-readings/${hiveId}/latest`);
      setLatestReading(data);
    } catch (error: any) {
      // If 404, it means there's no reading yet - this is normal for new hives
      if (error.response?.status !== 404) {
        toast.error('Erro ao carregar última leitura');
      }
      // Keep latestReading as null to show '-' in the cards
      setLatestReading(null);
    }
  };

  const fetchReadings = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get<SensorReadingHistoryItem[]>(
        `/sensor-readings/${hiveId}/history`,
        {
          params: {
            from: dayjs(fromDate).format('YYYY-MM-DD'),
            to: dayjs(toDate).format('YYYY-MM-DD'),
          },
        }
      );
      setReadings(data);
    } catch (error: any) {
      toast.error('Erro ao carregar leituras dos sensores');
    } finally {
      setIsLoading(false);
    }
  };

  const chartData = readings.map((reading) => ({
    // Passe o timestamp como um número (milissegundos) para o eixo X
    time: dayjs(reading.time).valueOf(),
    // Crie uma label formatada separada para o Tooltip
    timestampLabel: dayjs(reading.time).format('DD/MM HH:mm'),
    peso: reading.weight ?? null,
    tempInterna: reading.internalTemperature ?? null,
    umidade: reading.internalHumidity ?? null,
    tempExterna: reading.externalTemperature ?? null,
  }));

  const formatXAxis = (tickItem: number) => {
    // Calcula a diferença de dias do filtro
    const rangeInDays = dayjs(toDate).diff(dayjs(fromDate), 'day');

    if (rangeInDays <= 7) {
      // Até 7 dias: Mostra Dia/Mês Hora:Minuto
      return dayjs(tickItem).format('DD/MM HH:mm');
    }
    if (rangeInDays <= 60) {
      // De 8 a 60 dias: Mostra Dia/Mês
      return dayjs(tickItem).format('DD/MM');
    }
    // Mais de 60 dias: Mostra Mês/Ano
    return dayjs(tickItem).format('MMM/YY');
  };

  const quickRanges = [
    { label: '7 dias', days: 7 },
    { label: '15 dias', days: 15 },
    { label: '30 dias', days: 30 },
  ];

  const setQuickRange = (days: number) => {
    setFromDate(dayjs().subtract(days, 'day').toDate());
    setToDate(new Date());
  };

  const handleDownloadCSV = async () => {
    try {
      const response = await api.get(
        `/sensor-readings/${hiveId}/history/export`,
        {
          params: {
            from: dayjs(fromDate).format('YYYY-MM-DD'),
            to: dayjs(toDate).format('YYYY-MM-DD'),
            hive: hiveName || 'Colmeia',
          },
          responseType: 'blob',
        }
      );

      // Criar um link temporário para download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Tentar pegar o nome do arquivo do header Content-Disposition
      const contentDisposition = response.headers['content-disposition'];
      let filename = `historico_${dayjs(fromDate).format('YYYY-MM-DD')}_${dayjs(toDate).format('YYYY-MM-DD')}.csv`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Download iniciado com sucesso');
    } catch (error: any) {
      toast.error('Erro ao fazer download do CSV');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Controles */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <CardTitle>Filtros</CardTitle>
          <div className="flex gap-2 w-full sm:w-auto">
            <CopyHiveIdButton hiveId={hiveId} variant="button" />
            <Button onClick={handleDownloadCSV} variant="outline" size="sm" className="flex-1 sm:flex-none">
              <Download className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Exportar CSV</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Data Inicial</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dayjs(fromDate).format('DD/MM/YYYY')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={fromDate}
                    onSelect={(date) => date && setFromDate(date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Data Final</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dayjs(toDate).format('DD/MM/YYYY')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={toDate}
                    onSelect={(date) => date && setToDate(date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Últimos</label>
              <div className="flex gap-2 flex-wrap">
                {quickRanges.map((range) => (
                  <Button
                    key={range.days}
                    variant="outline"
                    size="sm"
                    onClick={() => setQuickRange(range.days)}
                    className="whitespace-nowrap"
                  >
                    {range.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cards de métricas atuais */}
      <div className="grid gap-3 md:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Peso</CardTitle>
            <Weight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestReading?.weight != null ? `${latestReading.weight.toFixed(2)} kg` : '-'}
            </div>
            <p className="text-xs text-muted-foreground">
              {latestReading ? dayjs(latestReading.timestamp).format('DD/MM/YYYY HH:mm') : 'Sem dados'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Temperatura Interna</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestReading?.internalTemperature != null ? `${latestReading.internalTemperature.toFixed(1)}°C` : '-'}
            </div>
            <p className="text-xs text-muted-foreground">
              {latestReading ? dayjs(latestReading.timestamp).format('DD/MM/YYYY HH:mm') : 'Sem dados'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Umidade Interna</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestReading?.internalHumidity != null ? `${latestReading.internalHumidity.toFixed(1)}%` : '-'}
            </div>
            <p className="text-xs text-muted-foreground">
              {latestReading ? dayjs(latestReading.timestamp).format('DD/MM/YYYY HH:mm') : 'Sem dados'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Temperatura Externa</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestReading?.externalTemperature != null ? `${latestReading.externalTemperature.toFixed(1)}°C` : '-'}
            </div>
            <p className="text-xs text-muted-foreground">
              {latestReading ? dayjs(latestReading.timestamp).format('DD/MM/YYYY HH:mm') : 'Sem dados'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">Histórico de Peso</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="time"
                type="number"
                scale="time"
                domain={['dataMin', 'dataMax']}
                tickFormatter={formatXAxis}
                tick={{ fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis />
              <Tooltip 
                labelFormatter={(value, payload) => `Data: ${payload?.[0]?.payload?.timestampLabel}`}
                formatter={(value: any) => [`${Number(value).toFixed(2)} kg`, 'Peso']}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="peso" 
                stroke="hsl(var(--primary))" 
                name="Peso (kg)"
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">Histórico de Temperatura</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="time"
                type="number"
                scale="time"
                domain={['dataMin', 'dataMax']}
                tickFormatter={formatXAxis}
                tick={{ fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis />
              <Tooltip 
                labelFormatter={(value, payload) => `Data: ${payload?.[0]?.payload?.timestampLabel}`}
                formatter={(value: any, name: string) => {
                  if (value === null) return ['N/A', name];
                  return [`${Number(value).toFixed(1)}°C`, name];
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="tempInterna"
                stroke="hsl(var(--destructive))"
                name="Temp. Interna (°C)"
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="tempExterna"
                stroke="hsl(var(--accent))"
                name="Temp. Externa (°C)"
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">Histórico de Umidade</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="time"
                type="number"
                scale="time"
                domain={['dataMin', 'dataMax']}
                tickFormatter={formatXAxis}
                tick={{ fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis />
              <Tooltip 
                labelFormatter={(value, payload) => `Data: ${payload?.[0]?.payload?.timestampLabel}`}
                formatter={(value: any) => {
                  if (value === null) return ['N/A', 'Umidade'];
                  return [`${Number(value).toFixed(1)}%`, 'Umidade'];
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="umidade"
                stroke="hsl(var(--accent-foreground))"
                name="Umidade (%)"
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

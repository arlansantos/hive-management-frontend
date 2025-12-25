import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { Harvest, PaginationResponseDto } from '@/types/api';
import { toast } from 'sonner';
import dayjs from '@/lib/dayjs';
import { Pagination } from '@/components/Pagination';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const harvestSchema = z.object({
  date: z.string().optional(),
  honeyWeight: z.string().optional(),
  waxWeight: z.string().optional(),
  notes: z.string().optional(),
});

type HarvestFormValues = z.infer<typeof harvestSchema>;

interface HarvestsTabProps {
  apiaryId: string;
}

export const HarvestsTab = ({ apiaryId }: HarvestsTabProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [harvests, setHarvests] = useState<Harvest[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingHarvest, setEditingHarvest] = useState<Harvest | null>(null);
  const [deletingHarvest, setDeletingHarvest] = useState<Harvest | null>(null);

  const page = Number(searchParams.get('page')) || 1;
  const limit = Number(searchParams.get('limit')) || 10;

  const createForm = useForm<HarvestFormValues>({
    resolver: zodResolver(harvestSchema),
    defaultValues: { date: dayjs().format('YYYY-MM-DD'), honeyWeight: '', waxWeight: '', notes: '' },
  });

  const editForm = useForm<HarvestFormValues>({
    resolver: zodResolver(harvestSchema),
  });

  useEffect(() => {
    fetchHarvests();
  }, [page, limit, apiaryId]);

  useEffect(() => {
    if (editingHarvest) {
      editForm.reset({
        date: dayjs(editingHarvest.date).format('YYYY-MM-DD'),
        honeyWeight: editingHarvest.honeyWeight,
        waxWeight: editingHarvest.waxWeight,
        notes: editingHarvest.notes || '',
      });
    }
  }, [editingHarvest]);

  const fetchHarvests = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get<PaginationResponseDto<Harvest>>(`/harvests/apiary/${apiaryId}`, {
        params: { page, limit, orderDirection: 'DESC' },
      });
      setHarvests(data.data);
      setMeta(data.meta);
    } catch (error: any) {
      toast.error('Erro ao carregar colheitas');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateHarvest = async (values: HarvestFormValues) => {
    try {
      await api.post('/harvests', {
        apiaryId,
        date: values.date ? new Date(values.date) : undefined,
        honeyWeight: values.honeyWeight ? parseFloat(values.honeyWeight) : undefined,
        waxWeight: values.waxWeight ? parseFloat(values.waxWeight) : undefined,
        notes: values.notes,
      });
      toast.success('Colheita registrada com sucesso');
      setIsCreateOpen(false);
      createForm.reset();
      fetchHarvests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao registrar colheita');
    }
  };

  const handleUpdateHarvest = async (values: HarvestFormValues) => {
    if (!editingHarvest) return;
    try {
      await api.patch(`/harvests/${editingHarvest.id}`, {
        date: values.date ? new Date(values.date) : undefined,
        honeyWeight: values.honeyWeight ? parseFloat(values.honeyWeight) : undefined,
        waxWeight: values.waxWeight ? parseFloat(values.waxWeight) : undefined,
        notes: values.notes,
      });
      toast.success('Colheita atualizada com sucesso');
      setEditingHarvest(null);
      fetchHarvests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao atualizar colheita');
    }
  };

  const handleDeleteHarvest = async () => {
    if (!deletingHarvest) return;
    try {
      await api.delete(`/harvests/${deletingHarvest.id}`);
      toast.success('Colheita excluída com sucesso');
      setDeletingHarvest(null);
      fetchHarvests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao excluir colheita');
    }
  };

  const updateSearchParams = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set(key, value);
    if (key !== 'page') newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const formatWeight = (weight: string) => {
    return parseFloat(weight).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <>
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <CardTitle>Colheitas do Apiário</CardTitle>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Colheita
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[95vw] sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Registrar Nova Colheita</DialogTitle>
                </DialogHeader>
                <Form {...createForm}>
                  <form onSubmit={createForm.handleSubmit(handleCreateHarvest)} className="space-y-4">
                    <FormField
                      control={createForm.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Data</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        control={createForm.control}
                        name="honeyWeight"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Peso do Mel (kg)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.01" placeholder="40.00" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={createForm.control}
                        name="waxWeight"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Peso da Cera (kg)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.01" placeholder="5.00" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={createForm.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Observações</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Notas sobre a colheita..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={createForm.formState.isSubmitting}>
                      {createForm.formState.isSubmitting ? 'Registrando...' : 'Registrar'}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[100px]">Data</TableHead>
                  <TableHead className="min-w-[90px]">Mel (kg)</TableHead>
                  <TableHead className="hidden sm:table-cell min-w-[90px]">Cera (kg)</TableHead>
                  <TableHead className="hidden md:table-cell min-w-[150px]">Notas</TableHead>
                  <TableHead className="text-right min-w-[80px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                      <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-16" /></TableCell>
                      <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : harvests.length > 0 ? (
                  harvests.map((harvest) => (
                    <TableRow key={harvest.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span>{dayjs(harvest.date).format('DD/MM/YYYY')}</span>
                          <span className="sm:hidden text-xs text-muted-foreground">
                            Cera: {formatWeight(harvest.waxWeight)} kg
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{formatWeight(harvest.honeyWeight)} kg</TableCell>
                      <TableCell className="hidden sm:table-cell font-medium">{formatWeight(harvest.waxWeight)} kg</TableCell>
                      <TableCell className="hidden md:table-cell max-w-xs truncate">{harvest.notes || '-'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => setEditingHarvest(harvest)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeletingHarvest(harvest)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      Nenhuma colheita registrada
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          {meta && (
            <Pagination
              meta={meta}
              onPageChange={(page) => updateSearchParams('page', page.toString())}
              onLimitChange={(limit) => updateSearchParams('limit', limit.toString())}
            />
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editingHarvest} onOpenChange={(open) => !open && setEditingHarvest(null)}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Colheita</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleUpdateHarvest)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="honeyWeight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Peso do Mel (kg)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="waxWeight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Peso da Cera (kg)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={editForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observações</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">Atualizar</Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingHarvest} onOpenChange={(open) => !open && setDeletingHarvest(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta colheita? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteHarvest} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

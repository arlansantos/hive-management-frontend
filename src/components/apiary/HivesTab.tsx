import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Eye } from 'lucide-react';
import { api } from '@/lib/api';
import { Hive, PaginationResponseDto } from '@/types/api';
import { toast } from 'sonner';
import dayjs from '@/lib/dayjs';
import { Pagination } from '@/components/Pagination';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getHiveStatusLabel, getHiveStatusOptions, HiveStatus } from '@/lib/enums';
import { CopyHiveIdButton } from '@/components/hive/CopyHiveIdButton';

const hiveSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(100, 'Nome muito longo'),
  status: z.enum([
    HiveStatus.ACTIVE,
    HiveStatus.OFFLINE,
    HiveStatus.INACTIVE,
    HiveStatus.MAINTENANCE,
  ], { required_error: 'Status é obrigatório' }),
});

type HiveFormValues = z.infer<typeof hiveSchema>;

interface HivesTabProps {
  apiaryId: string;
}

export const HivesTab = ({ apiaryId }: HivesTabProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [hives, setHives] = useState<Hive[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingHive, setEditingHive] = useState<Hive | null>(null);
  const [deletingHive, setDeletingHive] = useState<Hive | null>(null);

  const page = Number(searchParams.get('page')) || 1;
  const limit = Number(searchParams.get('limit')) || 10;

  const createForm = useForm<HiveFormValues>({
    resolver: zodResolver(hiveSchema),
    defaultValues: { name: '', status: HiveStatus.ACTIVE as any },
  });

  const editForm = useForm<HiveFormValues>({
    resolver: zodResolver(hiveSchema),
  });

  useEffect(() => {
    fetchHives();
  }, [page, limit, apiaryId]);

  useEffect(() => {
    if (editingHive) {
      editForm.reset({ name: editingHive.name, status: editingHive.status as any });
    }
  }, [editingHive]);

  const fetchHives = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get<PaginationResponseDto<Hive>>(`/hives/apiary/${apiaryId}`, {
        params: { page, limit, orderBy: 'createdAt', orderDirection: 'DESC' },
      });
      setHives(data.data);
      setMeta(data.meta);
    } catch (error: any) {
      toast.error('Erro ao carregar colmeias');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateHive = async (values: HiveFormValues) => {
    try {
      await api.post('/hives', { ...values, apiaryId });
      toast.success('Colmeia criada com sucesso');
      setIsCreateOpen(false);
      createForm.reset();
      fetchHives();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao criar colmeia');
    }
  };

  const handleUpdateHive = async (values: HiveFormValues) => {
    if (!editingHive) return;
    try {
      await api.patch(`/hives/${editingHive.id}`, values);
      toast.success('Colmeia atualizada com sucesso');
      setEditingHive(null);
      fetchHives();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao atualizar colmeia');
    }
  };

  const handleDeleteHive = async () => {
    if (!deletingHive) return;
    try {
      await api.delete(`/hives/${deletingHive.id}`);
      toast.success('Colmeia excluída com sucesso');
      setDeletingHive(null);
      fetchHives();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao excluir colmeia');
    }
  };

  const updateSearchParams = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set(key, value);
    if (key !== 'page') newParams.set('page', '1');
    setSearchParams(newParams);
  };

  return (
    <>
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <CardTitle>Colmeias do Apiário</CardTitle>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Colmeia
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[95vw] sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Criar Nova Colmeia</DialogTitle>
                </DialogHeader>
                <Form {...createForm}>
                  <form onSubmit={createForm.handleSubmit(handleCreateHive)} className="space-y-4">
                    <FormField
                      control={createForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: Colmeia 01" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione um status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {getHiveStatusOptions().map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={createForm.formState.isSubmitting}>
                      {createForm.formState.isSubmitting ? 'Criando...' : 'Criar'}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table className="min-w-[400px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[120px] sm:w-auto">Nome</TableHead>
                  <TableHead className="w-[70px] sm:w-auto">Status</TableHead>
                  <TableHead className="hidden md:table-cell">Última Leitura</TableHead>
                  <TableHead className="hidden lg:table-cell">Criado em</TableHead>
                  <TableHead className="text-right w-[100px] sm:w-[140px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-24 sm:w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16 sm:w-20" /></TableCell>
                      <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell className="hidden lg:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16 sm:w-20 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : hives.length > 0 ? (
                  hives.map((hive) => (
                    <TableRow key={hive.id}>
                      <TableCell className="font-medium text-xs sm:text-sm py-2 sm:py-4">{hive.name}</TableCell>
                      <TableCell className="text-xs sm:text-sm py-2 sm:py-4">{getHiveStatusLabel(hive.status)}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        {hive.lastRead ? dayjs(hive.lastRead).format('DD/MM/YYYY HH:mm') : '-'}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">{dayjs(hive.createdAt).format('DD/MM/YYYY HH:mm')}</TableCell>
                      <TableCell className="text-right py-2 sm:py-4">
                        <div className="flex justify-end gap-0 sm:gap-1">
                          <CopyHiveIdButton hiveId={hive.id} variant="icon" />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 sm:h-9 sm:w-9"
                            onClick={() => navigate(`/hives/${hive.id}`)}
                            title="Ver detalhes"
                          >
                            <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 sm:h-9 sm:w-9"
                            onClick={() => setEditingHive(hive)}
                            title="Editar"
                          >
                            <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 sm:h-9 sm:w-9"
                            onClick={() => setDeletingHive(hive)}
                            title="Excluir"
                          >
                            <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      Nenhuma colmeia encontrada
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

      <Dialog open={!!editingHive} onOpenChange={(open) => !open && setEditingHive(null)}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Colmeia</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleUpdateHive)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {getHiveStatusOptions().map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">Atualizar</Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingHive} onOpenChange={(open) => !open && setDeletingHive(null)}>
        <AlertDialogContent className="max-w-[95vw] sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a colmeia "{deletingHive?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="w-full sm:w-auto">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteHive} className="w-full sm:w-auto bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

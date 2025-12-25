import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { Apiary, PaginationResponseDto, CreateApiaryDto, UpdateApiaryDto } from '@/types/api';
import { toast } from 'sonner';
import dayjs from '@/lib/dayjs';
import { Pagination } from '@/components/Pagination';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const apiarySchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(100, 'Nome muito longo'),
});

type ApiaryFormValues = z.infer<typeof apiarySchema>;

const Apiaries = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [apiaries, setApiaries] = useState<Apiary[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingApiary, setEditingApiary] = useState<Apiary | null>(null);
  const [deletingApiary, setDeletingApiary] = useState<Apiary | null>(null);

  const page = Number(searchParams.get('page')) || 1;
  const limit = Number(searchParams.get('limit')) || 10;
  const orderBy = searchParams.get('orderBy') || 'createdAt';
  const orderDirection = (searchParams.get('orderDirection') as 'ASC' | 'DESC') || 'DESC';

  const createForm = useForm<ApiaryFormValues>({
    resolver: zodResolver(apiarySchema),
    defaultValues: { name: '' },
  });

  const editForm = useForm<ApiaryFormValues>({
    resolver: zodResolver(apiarySchema),
  });

  useEffect(() => {
    fetchApiaries();
  }, [page, limit, orderBy, orderDirection]);

  useEffect(() => {
    if (editingApiary) {
      editForm.reset({ name: editingApiary.name });
    }
  }, [editingApiary]);

  const fetchApiaries = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get<PaginationResponseDto<Apiary>>('/apiaries/user', {
        params: { page, limit, orderBy, orderDirection },
      });
      setApiaries(data.data);
      setMeta(data.meta);
    } catch (error: any) {
      toast.error('Erro ao carregar apiários');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateApiary = async (values: ApiaryFormValues) => {
    try {
      await api.post<Apiary>('/apiaries', values);
      toast.success('Apiário criado com sucesso');
      setIsCreateOpen(false);
      createForm.reset();
      fetchApiaries();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao criar apiário');
    }
  };

  const handleUpdateApiary = async (values: ApiaryFormValues) => {
    if (!editingApiary) return;
    try {
      await api.patch(`/apiaries/${editingApiary.id}`, values);
      toast.success('Apiário atualizado com sucesso');
      setEditingApiary(null);
      fetchApiaries();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao atualizar apiário');
    }
  };

  const handleDeleteApiary = async () => {
    if (!deletingApiary) return;
    try {
      await api.delete(`/apiaries/${deletingApiary.id}`);
      toast.success('Apiário excluído com sucesso');
      setDeletingApiary(null);
      fetchApiaries();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao excluir apiário');
    }
  };

  const updateSearchParams = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set(key, value);
    if (key !== 'page') newParams.set('page', '1');
    setSearchParams(newParams);
  };

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Apiários</h1>
          <p className="text-sm md:text-base text-muted-foreground">Gerencie seus apiários</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Novo Apiário
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[95vw] sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Criar Novo Apiário</DialogTitle>
            </DialogHeader>
            <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit(handleCreateApiary)} className="space-y-4">
                <FormField
                  control={createForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Apiário Principal" {...field} />
                      </FormControl>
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

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Lista de Apiários</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[150px]">Nome</TableHead>
                  <TableHead className="hidden md:table-cell min-w-[150px]">Criado em</TableHead>
                  <TableHead className="hidden lg:table-cell min-w-[150px]">Atualizado em</TableHead>
                  <TableHead className="text-right min-w-[120px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : apiaries.length > 0 ? (
                  apiaries.map((apiary) => (
                    <TableRow key={apiary.id}>
                      <TableCell className="font-medium">{apiary.name}</TableCell>
                      <TableCell className="hidden md:table-cell">{dayjs(apiary.createdAt).format('DD/MM/YYYY HH:mm')}</TableCell>
                      <TableCell className="hidden lg:table-cell">{dayjs(apiary.updatedAt).format('DD/MM/YYYY HH:mm')}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" asChild>
                            <Link to={`/apiaries/${apiary.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setEditingApiary(apiary)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeletingApiary(apiary)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      Nenhum apiário encontrado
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

      <Dialog open={!!editingApiary} onOpenChange={(open) => !open && setEditingApiary(null)}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Apiário</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleUpdateApiary)} className="space-y-4">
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
              <Button type="submit" className="w-full">Atualizar</Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingApiary} onOpenChange={(open) => !open && setDeletingApiary(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o apiário "{deletingApiary?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteApiary} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Apiaries;

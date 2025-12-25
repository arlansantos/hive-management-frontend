import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, CalendarIcon } from 'lucide-react';
import { api } from '@/lib/api';
import { Management, PaginationResponseDto } from '@/types/api';
import { toast } from 'sonner';
import dayjs from '@/lib/dayjs';
import { Pagination } from '@/components/Pagination';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { getManagementTypeOptions, getManagementTypeLabel, ManagementType } from '@/lib/enums';

const managementSchema = z.object({
  type: z.enum([
    ManagementType.INSPECTION,
    ManagementType.FEEDING,
    ManagementType.TREATMENT,
    ManagementType.QUEEN_MANAGEMENT,
    ManagementType.HIVE_MANAGEMENT,
    ManagementType.HARVEST_PREPARATION,
    ManagementType.OTHER,
  ], { required_error: 'Tipo é obrigatório' }),
  notes: z.string().optional(),
  date: z.date(),
});

type ManagementFormValues = z.infer<typeof managementSchema>;

interface ManagementsTabProps {
  hiveId: string;
}

export const ManagementsTab = ({ hiveId }: ManagementsTabProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [managements, setManagements] = useState<Management[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingManagement, setEditingManagement] = useState<Management | null>(null);
  const [deletingManagement, setDeletingManagement] = useState<Management | null>(null);

  const page = Number(searchParams.get('page')) || 1;
  const limit = Number(searchParams.get('limit')) || 10;

  const createForm = useForm<ManagementFormValues>({
    resolver: zodResolver(managementSchema),
    defaultValues: { 
      type: ManagementType.INSPECTION as any, 
      notes: '', 
      date: new Date() 
    },
  });

  const editForm = useForm<ManagementFormValues>({
    resolver: zodResolver(managementSchema),
  });

  useEffect(() => {
    fetchManagements();
  }, [page, limit, hiveId]);

  useEffect(() => {
    if (editingManagement) {
      editForm.reset({
        type: editingManagement.type as any,
        notes: editingManagement.notes || '',
        date: new Date(editingManagement.date),
      });
    }
  }, [editingManagement]);

  const fetchManagements = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get<PaginationResponseDto<Management>>(
        `/managements/hive/${hiveId}`,
        {
          params: { page, limit, orderBy: 'date', orderDirection: 'DESC' },
        }
      );
      setManagements(data.data);
      setMeta(data.meta);
    } catch (error: any) {
      toast.error('Erro ao carregar manejos');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateManagement = async (values: ManagementFormValues) => {
    try {
      await api.post('/managements', {
        hiveId,
        type: values.type,
        notes: values.notes || undefined,
        date: values.date.toISOString(),
      });
      toast.success('Manejo criado com sucesso');
      setIsCreateOpen(false);
      createForm.reset({ 
        type: ManagementType.INSPECTION as any, 
        notes: '', 
        date: new Date() 
      });
      fetchManagements();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao criar manejo');
    }
  };

  const handleUpdateManagement = async (values: ManagementFormValues) => {
    if (!editingManagement) return;
    try {
      await api.patch(`/managements/${editingManagement.id}`, {
        type: values.type,
        notes: values.notes || undefined,
        date: values.date.toISOString(),
      });
      toast.success('Manejo atualizado com sucesso');
      setEditingManagement(null);
      fetchManagements();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao atualizar manejo');
    }
  };

  const handleDeleteManagement = async () => {
    if (!deletingManagement) return;
    try {
      await api.delete(`/managements/${deletingManagement.id}`);
      toast.success('Manejo excluído com sucesso');
      setDeletingManagement(null);
      fetchManagements();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao excluir manejo');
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
            <CardTitle>Manejos da Colmeia</CardTitle>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Manejo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[95vw] sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Criar Novo Manejo</DialogTitle>
                </DialogHeader>
                <Form {...createForm}>
                  <form onSubmit={createForm.handleSubmit(handleCreateManagement)} className="space-y-4">
                    <FormField
                      control={createForm.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o tipo de manejo" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {getManagementTypeOptions().map((option) => (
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
                    <FormField
                      control={createForm.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Data</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value ? (
                                    dayjs(field.value).format('DD/MM/YYYY')
                                  ) : (
                                    <span>Selecione uma data</span>
                                  )}
                                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                initialFocus
                                className="pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Observações</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Ex: Colmeia saudável, boa postura..."
                              className="resize-none"
                              {...field}
                            />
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
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[100px]">Tipo</TableHead>
                  <TableHead className="min-w-[100px]">Data</TableHead>
                  <TableHead className="hidden md:table-cell min-w-[150px]">Observações</TableHead>
                  <TableHead className="text-right min-w-[80px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                      <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : managements.length > 0 ? (
                  managements.map((management) => (
                    <TableRow key={management.id}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col">
                          <span>{getManagementTypeLabel(management.type)}</span>
                          <span className="md:hidden text-xs text-muted-foreground line-clamp-1">
                            {management.notes || '-'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{dayjs(management.date).format('DD/MM/YYYY')}</TableCell>
                      <TableCell className="hidden md:table-cell max-w-md truncate">
                        {management.notes || '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditingManagement(management)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingManagement(management)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      Nenhum manejo encontrado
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

      <Dialog open={!!editingManagement} onOpenChange={(open) => !open && setEditingManagement(null)}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Manejo</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleUpdateManagement)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo de manejo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {getManagementTypeOptions().map((option) => (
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
              <FormField
                control={editForm.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              dayjs(field.value).format('DD/MM/YYYY')
                            ) : (
                              <span>Selecione uma data</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observações</FormLabel>
                    <FormControl>
                      <Textarea className="resize-none" {...field} />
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

      <AlertDialog open={!!deletingManagement} onOpenChange={(open) => !open && setDeletingManagement(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o manejo "{deletingManagement?.type}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteManagement}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

"use client";

import { useState } from "react";
import { useUser } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  saveTarefa,
  getTarefas,
  updateTarefa,
  completeTarefa,
  uncompleteTarefa,
  deleteTarefa,
  MarcetexTarefa
} from "@/lib/marcetex-store";
import { Timestamp } from "firebase/firestore";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  Plus,
  Search,
  Filter,
  X,
  Loader2,
  ArrowLeft,
  RotateCcw
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

interface TarefasListProps {
  tarefas: MarcetexTarefa[];
  onRefresh: () => void;
}

export function TarefasList({ tarefas, onRefresh }: TarefasListProps) {
  const { user } = useUser();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"todas" | "pendente" | "concluida">("todas");
  const [editingTarefa, setEditingTarefa] = useState<MarcetexTarefa | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({ titulo: "", descricao: "" });
  const [isLoading, setIsLoading] = useState(false);

  const userId = user?.uid || "";

  const filteredTarefas = tarefas.filter((tarefa) => {
    const matchesSearch =
      tarefa.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tarefa.descricao?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "todas" || tarefa.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleComplete = async (tarefa: MarcetexTarefa) => {
    if (tarefa.status === "pendente") {
      await completeTarefa(tarefa.id!, userId, user?.email?.split("@")[0] || "Usuário");
    } else {
      await uncompleteTarefa(tarefa.id!);
    }
    onRefresh();
    toast({
      title: tarefa.status === "pendente" ? "Tarefa concluída" : "Tarefa重新开放",
    });
  };

  const handleDelete = async (tarefaId: string) => {
    if (confirm("Deseja realmente excluir esta tarefa?")) {
      await deleteTarefa(tarefaId);
      onRefresh();
      toast({ title: "Tarefa excluída" });
    }
  };

  const handleEdit = (tarefa: MarcetexTarefa) => {
    setEditingTarefa(tarefa);
    setEditForm({ titulo: tarefa.titulo, descricao: tarefa.descricao || "" });
    setIsDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editForm.titulo.trim()) return;
    setIsLoading(true);
    await updateTarefa(editingTarefa!.id!, {
      titulo: editForm.titulo,
      descricao: editForm.descricao,
    });
    setIsLoading(false);
    setIsDialogOpen(false);
    setEditingTarefa(null);
    onRefresh();
    toast({ title: "Tarefa atualizada" });
  };

  const formatDate = (date: Date | Timestamp | undefined) => {
    if (!date) return "-";
    const d = "toDate" in date ? (date as any).toDate() : date;
    return format(d, "dd/MM/yyyy HH:mm", { locale: ptBR });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar tarefas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm"
          >
            <option value="todas">Todas</option>
            <option value="pendente">Pendentes</option>
            <option value="concluida">Concluídas</option>
          </select>
        </div>
      </div>

      {filteredTarefas.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-lg border border-dashed">
          <Circle className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">Nenhuma tarefa encontrada</h3>
          <p className="text-muted-foreground">
            {searchTerm || statusFilter !== "todas"
              ? "Tente ajustar os filtros de busca."
              : "Crie sua primeira tarefa."}
          </p>
        </div>
      ) : (
        <div className="rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Status</TableHead>
                <TableHead>Tarefa</TableHead>
                <TableHead>Criado por</TableHead>
                <TableHead>Data Criação</TableHead>
                <TableHead>Concluído por</TableHead>
                <TableHead>Data Conclusão</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTarefas.map((tarefa) => (
                <TableRow key={tarefa.id} className={tarefa.status === "concluida" ? "opacity-60" : ""}>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleComplete(tarefa)}
                      className={tarefa.status === "concluida" ? "text-green-500" : "text-muted-foreground hover:text-green-500"}
                    >
                      {tarefa.status === "concluida" ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className={`font-medium ${tarefa.status === "concluida" ? "line-through text-muted-foreground" : ""}`}>
                        {tarefa.titulo}
                      </span>
                      {tarefa.descricao && (
                        <span className="text-xs text-muted-foreground truncate max-w-xs">
                          {tarefa.descricao}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{tarefa.createdByName}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{formatDate(tarefa.createdAt)}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-green-600">
                      {tarefa.completedByName || "-"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{formatDate(tarefa.completedAt)}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    {tarefa.createdBy === userId && (
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(tarefa)}
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(tarefa.id!)}
                          className="h-8 w-8 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Tarefa</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Título</Label>
              <Input
                value={editForm.titulo}
                onChange={(e) => setEditForm({ ...editForm, titulo: e.target.value })}
                placeholder="Título da tarefa"
              />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                value={editForm.descricao}
                onChange={(e) => setEditForm({ ...editForm, descricao: e.target.value })}
                placeholder="Descrição opcional"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveEdit} disabled={isLoading || !editForm.titulo.trim()}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface TarefaFormProps {
  onComplete: () => void;
}

export function TarefaForm({ onComplete }: TarefaFormProps) {
  const { user } = useUser();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({ titulo: "", descricao: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titulo.trim()) return;

    setIsLoading(true);
    const userId = user?.uid || "";
    const userName = user?.email?.split("@")[0] || "Usuário";

    await saveTarefa({
      titulo: form.titulo,
      descricao: form.descricao,
      createdBy: userId,
      createdByName: userName,
    });

    setIsLoading(false);
    setForm({ titulo: "", descricao: "" });
    onComplete();
    toast({ title: "Tarefa criada com sucesso" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Título da Tarefa</Label>
        <Input
          value={form.titulo}
          onChange={(e) => setForm({ ...form, titulo: e.target.value })}
          placeholder="Digite o título da tarefa"
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Descrição (opcional)</Label>
        <Textarea
          value={form.descricao}
          onChange={(e) => setForm({ ...form, descricao: e.target.value })}
          placeholder="Adicione mais detalhes sobre a tarefa"
          rows={3}
        />
      </div>
      <Button type="submit" disabled={isLoading || !form.titulo.trim()} className="w-full">
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        <Plus className="mr-2 h-4 w-4" />
        Criar Tarefa
      </Button>
    </form>
  );
}
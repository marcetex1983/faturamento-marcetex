
"use client";

import { useState } from "react";
import { MarcetexOrder, deleteOrder, updateOrderStatus } from "@/lib/marcetex-store";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MoreHorizontal, Search, Trash2, Receipt, User, Calendar } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const statusMap = {
  pending: { label: "Pendente", color: "bg-yellow-500/10 text-yellow-600 border-yellow-200" },
  paid: { label: "Pago", color: "bg-green-500/10 text-green-600 border-green-200" },
  late: { label: "Atrasado", color: "bg-red-500/10 text-red-600 border-red-200" },
  partial: { label: "Parcial", color: "bg-blue-500/10 text-blue-600 border-blue-200" },
};

export function OrderList({ orders, onRefresh }: { orders: MarcetexOrder[], onRefresh: () => void }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOrders = orders.filter(order => 
    order.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.orderNumber?.includes(searchTerm)
  );

  const handleDelete = async (id: string) => {
    if (confirm("Deseja realmente excluir este pedido?")) {
      await deleteOrder(id);
      onRefresh();
    }
  };

  const handleStatusChange = async (id: string, status: MarcetexOrder['status']) => {
    await updateOrderStatus(id, status);
    onRefresh();
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-20 bg-card rounded-lg border border-dashed">
        <Receipt className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">Nenhum pedido cadastrado</h3>
        <p className="text-muted-foreground">Clique no botão "Novo Pedido" para começar.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por cliente ou Nº pedido..."
          className="pl-8"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nº / Data</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Vendedor</TableHead>
              <TableHead>Valor Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-bold">#{order.orderNumber}</span>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(order.saleDate), "dd/MM/yyyy")}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <User className="h-3 w-3 text-primary" />
                    <span>{order.clientName}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground text-xs">
                  {order.vendedor}
                </TableCell>
                <TableCell className="font-semibold">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order.finalTotal)}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={statusMap[order.status || 'pending'].color}>
                    {statusMap[order.status || 'pending'].label}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Ações</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => handleStatusChange(order.id!, 'paid')}>
                        Marcar como Pago
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange(order.id!, 'pending')}>
                        Marcar como Pendente
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => handleDelete(order.id!)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

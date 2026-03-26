
"use client";

import { MarcetexOrder } from "@/lib/marcetex-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  DollarSign, 
  Clock, 
  ArrowUpCircle,
  ArrowDownCircle,
  Receipt
} from "lucide-react";

export function DashboardSummary({ orders }: { orders: MarcetexOrder[] }) {
  const totalValue = orders.reduce((acc, order) => acc + (order.finalTotal || 0), 0);
  
  const paidOrders = orders.filter(o => o.status === 'paid');
  const receivedValue = paidOrders.reduce((acc, order) => acc + (order.finalTotal || 0), 0);

  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'partial');
  const pendingValue = pendingOrders.reduce((acc, order) => acc + (order.finalTotal || 0), 0);

  const stats = [
    {
      title: "Total de Pedidos",
      value: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalValue),
      icon: Receipt,
      description: `${orders.length} pedidos no sistema`,
      color: "text-primary"
    },
    {
      title: "Valor Recebido",
      value: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(receivedValue),
      icon: ArrowUpCircle,
      description: "Pedidos marcados como pagos",
      color: "text-green-600"
    },
    {
      title: "Valor em Aberto",
      value: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(pendingValue),
      icon: Clock,
      description: "Pedidos pendentes",
      color: "text-yellow-600"
    },
    {
      title: "Média por Pedido",
      value: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(orders.length > 0 ? totalValue / orders.length : 0),
      icon: DollarSign,
      description: "Ticket médio de vendas",
      color: "text-blue-600"
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, i) => (
        <Card key={i} className="shadow-sm border-l-4 border-l-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">{stat.title}</CardTitle>
            <stat.icon className={`h-5 w-5 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

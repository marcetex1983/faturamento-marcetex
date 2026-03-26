"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  MarcetexOrder, 
  MarcetexItem, 
  MarcetexOccurrence, 
  MarcetexClient,
  MarcetexInstallment,
  saveOrder,
  getClients
} from "@/lib/marcetex-store";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Save, Loader2, Plus, Trash2, Search, Check, ChevronsUpDown, Calendar, XCircle } from "lucide-react";

const VENDEDORES = [
  "ADRIANA PINTOR",
  "ALLAN",
  "ANA GABRIELA",
  "DIEGO SESTARI",
  "JULIO STANCIOLI",
  "MAYARA",
  "ROSE RAMOS",
  "VIVIANE"
].sort();

export function OrderForm({ onComplete }: { onComplete: () => void }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<MarcetexClient[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isClientPopoverOpen, setIsClientPopoverOpen] = useState(false);
  
  const [formData, setFormData] = useState<Omit<MarcetexOrder, 'id' | 'createdAt' | 'status' | 'clientName'>>({
    orderNumber: "",
    vendedor: "",
    saleDate: new Date().toISOString().split('T')[0],
    projectDescription: "",
    clientId: "",
    items: [{ quantity: 1, name: "", unitPrice: 0, totalPrice: 0 }],
    totalItems: 0,
    ipiPercent: 0,
    ipiValue: 0,
    shipping: 0,
    finalTotal: 0,
    paymentType: 'cash',
    paymentDetails: "",
    expectedPaymentDate: "",
    actualPaymentDate: "",
    installmentsCount: 1,
    installments: [],
    occurrences: [],
  });

  useEffect(() => {
    const fetchClients = async () => {
      const data = await getClients();
      setClients(data);
    };
    fetchClients();
  }, []);

  useEffect(() => {
    const subtotal = formData.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    const ipiVal = (subtotal * (formData.ipiPercent / 100));
    const total = subtotal + ipiVal + Number(formData.shipping);

    setFormData(prev => ({
      ...prev,
      totalItems: subtotal,
      ipiValue: ipiVal,
      finalTotal: total
    }));
  }, [formData.items, formData.ipiPercent, formData.shipping]);

  useEffect(() => {
    if ((formData.paymentType === 'installments' || formData.paymentType === 'custom') && formData.installmentsCount && formData.installmentsCount > 0) {
      const count = formData.installmentsCount;
      const currentInstallments = formData.installments || [];
      
      if (currentInstallments.length !== count) {
        const newInstallments = Array.from({ length: count }, (_, i) => {
          return currentInstallments[i] || {
            number: i + 1,
            expectedDate: "",
            actualDate: "",
            value: Number((formData.finalTotal / count).toFixed(2))
          };
        });
        setFormData(prev => ({ ...prev, installments: newInstallments }));
      }
    }
  }, [formData.paymentType, formData.installmentsCount, formData.finalTotal]);

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.document.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedClient = clients.find(c => c.id === formData.clientId);

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { quantity: 1, name: "", unitPrice: 0, totalPrice: 0 }]
    }));
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateItem = (index: number, field: keyof MarcetexItem, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i === index) {
          const updated = { ...item, [field]: value };
          if (field === 'quantity' || field === 'unitPrice') {
            updated.totalPrice = updated.quantity * updated.unitPrice;
          }
          return updated;
        }
        return item;
      })
    }));
  };

  const updateInstallment = (index: number, field: keyof MarcetexInstallment, value: any) => {
    setFormData(prev => ({
      ...prev,
      installments: prev.installments?.map((inst, i) => i === index ? { ...inst, [field]: value } : inst)
    }));
  };

  const addOccurrence = () => {
    setFormData(prev => ({
      ...prev,
      occurrences: [
        ...prev.occurrences, 
        { 
          number: (prev.occurrences.length + 1).toString(), 
          date: new Date().toISOString().split('T')[0], 
          user: "", 
          text: "" 
        }
      ]
    }));
  };

  const removeOccurrence = (index: number) => {
    setFormData(prev => ({
      ...prev,
      occurrences: prev.occurrences.filter((_, i) => i !== index)
    }));
  };

  const updateOccurrence = (index: number, field: keyof MarcetexOccurrence, value: string) => {
    setFormData(prev => ({
      ...prev,
      occurrences: prev.occurrences.map((occ, i) => i === index ? { ...occ, [field]: value } : occ)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientId) {
      toast({ title: "Selecione um cliente", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const selectedClient = clients.find(c => c.id === formData.clientId);
      await saveOrder({
        ...formData,
        clientName: selectedClient?.name || "Desconhecido"
      });
      toast({ title: "Sucesso!", description: "Pedido cadastrado com sucesso." });
      onComplete();
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao salvar pedido.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-muted/20 p-4 rounded-lg border">
        <div className="space-y-2">
          <Label className="text-[#181499] font-bold">Nº do Pedido</Label>
          <Input 
            required
            value={formData.orderNumber}
            onChange={(e) => setFormData({...formData, orderNumber: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[#181499] font-bold">Vendedor</Label>
          <Select 
            value={formData.vendedor} 
            onValueChange={(val) => setFormData({...formData, vendedor: val})}
            required
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Selecione..." />
            </SelectTrigger>
            <SelectContent>
              {VENDEDORES.map((v) => (
                <SelectItem key={v} value={v}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-[#181499] font-bold">Data da Venda</Label>
          <Input 
            type="date"
            required
            value={formData.saleDate}
            onChange={(e) => setFormData({...formData, saleDate: e.target.value})}
          />
        </div>

        <div className="md:col-span-4 space-y-2 border-t pt-4 mt-2">
          <Label className="text-[#181499] font-bold text-lg">Cliente</Label>
          <Popover open={isClientPopoverOpen} onOpenChange={setIsClientPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={isClientPopoverOpen}
                className="w-full justify-between h-12 text-left font-normal border-2 focus:ring-[#5ac0ea] text-[#00114b]"
              >
                {selectedClient ? (
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{selectedClient.name}</span>
                    <span className="text-xs text-muted-foreground border-l pl-2">{selectedClient.document}</span>
                  </div>
                ) : (
                  "Pesquisar cliente por nome ou CPF/CNPJ..."
                )}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
              <div className="flex items-center border-b px-3 bg-muted/20">
                <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                <input
                  placeholder="Digite para buscar..."
                  className="w-full h-10 bg-transparent border-none focus:outline-none px-2 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <ScrollArea className="h-[300px]">
                <div className="p-1">
                  {filteredClients.length === 0 ? (
                    <div className="p-4 text-sm text-center text-muted-foreground">Nenhum cliente encontrado.</div>
                  ) : (
                    filteredClients.map((client) => (
                      <Button
                        key={client.id}
                        variant="ghost"
                        className="w-full justify-start font-normal h-auto py-3 px-4 hover:bg-accent text-[#00114b]"
                        onClick={() => {
                          setFormData({...formData, clientId: client.id!});
                          setIsClientPopoverOpen(false);
                          setSearchQuery("");
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4 text-[#5ac0ea]",
                            formData.clientId === client.id ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <div className="flex flex-col items-start gap-0.5 overflow-hidden text-left">
                          <span className="font-semibold truncate w-full">{client.name}</span>
                          <span className="text-[10px] text-muted-foreground uppercase">{client.document}</span>
                        </div>
                      </Button>
                    ))
                  )}
                </div>
              </ScrollArea>
            </PopoverContent>
          </Popover>
        </div>

        <div className="md:col-span-4 space-y-2">
          <Label className="text-[#181499] font-bold">Descrição da Obra</Label>
          <Input 
            value={formData.projectDescription}
            onChange={(e) => setFormData({...formData, projectDescription: e.target.value})}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#181499]/20 pb-2">
          <h3 className="font-bold text-[#181499] uppercase tracking-tight">Itens do Pedido</h3>
        </div>
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-20">Qtde</TableHead>
              <TableHead>Item</TableHead>
              <TableHead className="w-32">Valor Unit.</TableHead>
              <TableHead className="w-32">Valor Total</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {formData.items.map((item, index) => (
              <TableRow key={index}>
                <TableCell>
                  <Input 
                    type="number" 
                    step="0.01"
                    className="h-9"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                  />
                </TableCell>
                <TableCell>
                  <Input 
                    className="h-9"
                    value={item.name}
                    onChange={(e) => updateItem(index, 'name', e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <Input 
                    type="number" 
                    step="0.01"
                    className="h-9"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(index, 'unitPrice', Number(e.target.value))}
                  />
                </TableCell>
                <TableCell className="font-medium text-right">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.totalPrice)}
                </TableCell>
                <TableCell>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={() => {
                      if (confirm("Deseja realmente remover este item do pedido?")) {
                        removeItem(index);
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          onClick={addItem} 
          className="w-full h-10 border-dashed border-2 text-[#00114b] border-primary/30 hover:bg-primary/5 gap-2"
        >
          <Plus className="h-4 w-4" /> Adicionar Novo Item
        </Button>
      </div>

      <div className="flex flex-col md:flex-row justify-end gap-6 border-t pt-4">
        <div className="w-full md:w-80 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-[#181499]">Totalizado:</span>
            <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(formData.totalItems)}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-[#181499]">IPI (%):</span>
            <div className="flex items-center gap-2">
              <Input 
                type="number" 
                className="h-8 w-16 text-right"
                value={formData.ipiPercent}
                onChange={(e) => setFormData({...formData, ipePercent: Number(e.target.value)})}
              />
              <span className="text-xs text-muted-foreground w-20 text-right">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(formData.ipiValue)}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-[#181499]">Frete:</span>
            <Input 
              type="number" 
              className="h-8 w-32 text-right"
              value={formData.shipping}
              onChange={(e) => setFormData({...formData, shipping: Number(e.target.value)})}
            />
          </div>
          <div className="flex items-center justify-between pt-2 border-t-2 border-[#5ac0ea] text-[#5ac0ea]">
            <span className="font-bold">Valor Total:</span>
            <span className="font-bold text-lg">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(formData.finalTotal)}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-[#181499] border-b border-[#181499]/20 pb-2 uppercase tracking-tight">Condições de Pagamento</h3>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[#181499] font-bold">Tipo de Pagamento</Label>
              <Select 
                value={formData.paymentType} 
                onValueChange={(val: any) => setFormData({...formData, paymentType: val})}
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Selecione a forma de pagamento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">À Vista</SelectItem>
                  <SelectItem value="installments">Parcelado</SelectItem>
                  <SelectItem value="custom">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(formData.paymentType === 'installments' || formData.paymentType === 'custom') && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                <Label className="text-[#181499] font-bold">Número de Parcelas</Label>
                <Input 
                  type="number"
                  className="h-11"
                  value={formData.installmentsCount || ""}
                  onChange={(e) => setFormData({...formData, installmentsCount: Number(e.target.value)})}
                  placeholder="Ex: 3"
                />
              </div>
            )}
          </div>

          {formData.paymentType === 'custom' && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
              <Label className="text-[#181499] font-bold">Como será pago (Detalhes)</Label>
              <Textarea 
                className="min-h-[80px]"
                placeholder="Descreva aqui a forma de pagamento negociada para estas parcelas..."
                value={formData.paymentDetails}
                onChange={(e) => setFormData({...formData, paymentDetails: e.target.value})}
              />
            </div>
          )}

          {formData.paymentType === 'cash' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
              <div className="space-y-2">
                <Label className="text-[#181499] font-bold">Previsão de Pagamento</Label>
                <Input 
                  type="date"
                  className="h-11"
                  value={formData.expectedPaymentDate || ""}
                  onChange={(e) => setFormData({...formData, expectedPaymentDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[#181499] font-bold">Data de Pagamento</Label>
                <Input 
                  type="date"
                  className="h-11"
                  value={formData.actualPaymentDate || ""}
                  onChange={(e) => setFormData({...formData, actualPaymentDate: e.target.value})}
                />
              </div>
            </div>
          )}

          {(formData.paymentType === 'installments' || formData.paymentType === 'custom') && formData.installments && formData.installments.length > 0 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 border-l-2 border-[#5ac0ea]/30 pl-4">
              <div className="flex items-center gap-2 text-[#181499] font-bold text-xs uppercase tracking-widest">
                <Calendar className="h-4 w-4" /> Cronograma de Parcelas
              </div>
              <div className="grid gap-3">
                {formData.installments.map((inst, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 border rounded-md bg-muted/5 items-end shadow-sm">
                    <div className="md:col-span-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Parc.</Label>
                      <div className="h-9 flex items-center justify-center font-bold text-secondary">{inst.number}</div>
                    </div>
                    <div className="md:col-span-3">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Valor (R$)</Label>
                      <Input 
                        type="number" 
                        step="0.01"
                        className="h-9" 
                        value={inst.value}
                        onChange={(e) => updateInstallment(idx, 'value', Number(e.target.value))}
                      />
                    </div>
                    <div className="md:col-span-4">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Previsão</Label>
                      <Input 
                        type="date" 
                        className="h-9" 
                        value={inst.expectedDate}
                        onChange={(e) => updateInstallment(idx, 'expectedDate', e.target.value)}
                      />
                    </div>
                    <div className="md:col-span-4">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Pago Em</Label>
                      <Input 
                        type="date" 
                        className="h-9" 
                        value={inst.actualDate || ""}
                        onChange={(e) => updateInstallment(idx, 'actualDate', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {formData.paymentType !== 'custom' && (
            <div className="space-y-2">
              <Label className="text-[#181499] font-bold">Observações do Pagamento</Label>
              <Textarea 
                className="min-h-[100px]"
                placeholder="Detalhes adicionais sobre o pagamento..."
                value={formData.paymentDetails}
                onChange={(e) => setFormData({...formData, paymentDetails: e.target.value})}
              />
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#181499]/20 pb-2">
          <h3 className="font-bold text-[#181499] uppercase tracking-tight">Ocorrências</h3>
        </div>
        {formData.occurrences.length === 0 ? (
          <p className="text-xs text-muted-foreground italic text-center py-4 bg-muted/20 rounded-md border border-dashed">
            Nenhuma ocorrência registrada para este pedido.
          </p>
        ) : (
          <div className="space-y-3">
            {formData.occurrences.map((occ, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 border rounded-md bg-muted/10 relative">
                <div className="md:col-span-1 space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-[#181499]">Nº</Label>
                  <Input value={occ.number} onChange={(e) => updateOccurrence(idx, 'number', e.target.value)} className="h-8" />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-[#181499]">Data</Label>
                  <Input type="date" value={occ.date} onChange={(e) => updateOccurrence(idx, 'date', e.target.value)} className="h-8" />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-[#181499]">Usuário</Label>
                  <Input value={occ.user} onChange={(e) => updateOccurrence(idx, 'user', e.target.value)} className="h-8" />
                </div>
                <div className="md:col-span-6 space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-[#181499]">Ocorrência</Label>
                  <Input value={occ.text} onChange={(e) => updateOccurrence(idx, 'text', e.target.value)} className="h-8" />
                </div>
                <div className="md:col-span-1 flex items-end justify-center">
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={() => {
                      if (confirm("Deseja realmente remover esta ocorrência?")) {
                        removeOccurrence(idx);
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          onClick={addOccurrence} 
          className="w-full h-10 border-dashed border-2 text-[#00114b] border-primary/30 hover:bg-primary/5 gap-2"
        >
          <Plus className="h-4 w-4" /> Nova Ocorrência
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Button 
          type="button" 
          variant="destructive" 
          className="flex-1 py-6 text-lg font-bold shadow-md text-[#00114b]" 
          onClick={() => {
            if (confirm("Deseja cancelar a edição deste pedido? Os dados não salvos serão perdidos.")) {
              onComplete();
            }
          }}
          disabled={loading}
        >
          <XCircle className="mr-2 h-5 w-5" />
          Cancelar
        </Button>
        <Button 
          type="submit" 
          className="flex-[2] bg-[#5ac0ea] hover:bg-[#5ac0ea]/90 text-[#00114b] py-6 text-lg font-bold shadow-md transition-all active:scale-[0.98]" 
          disabled={loading}
        >
          {loading ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 h-5 w-5" />}
          Finalizar e Salvar Pedido
        </Button>
      </div>
    </form>
  );
}

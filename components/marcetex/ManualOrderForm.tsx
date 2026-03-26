"use client";

import { useState } from "react";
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
import { saveOrder } from "@/lib/marcetex-store";
import { useToast } from "@/hooks/use-toast";
import { Save, Loader2 } from "lucide-react";

export function ManualOrderForm({ onComplete }: { onComplete: () => void }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    clientName: "",
    clientDocument: "",
    clientEmail: "",
    clientPhone: "",
    clientAddress: "",
    subtotal: 0,
    discount: 0,
    total: 0,
    occurrences: "",
    paymentType: 'cash',
    installmentsCount: 1,
    expectedPaymentDate: "",
    actualPaymentDate: "",
  });

  const formatDocument = (value: string) => {
    const cleanValue = value.replace(/\D/g, "").slice(0, 14);
    if (cleanValue.length <= 11) {
      return cleanValue
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})/, "$1-$2");
    } else {
      return cleanValue
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1/$2")
        .replace(/(\d{4})(\d{1,2})/, "$1-$2");
    }
  };

  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = formatDocument(e.target.value);
    setFormData({ ...formData, clientDocument: masked });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveOrder({
        orderNumber: `M-${Date.now().toString().slice(-6)}`,
        vendedor: "Manual",
        saleDate: new Date().toISOString().split('T')[0],
        projectDescription: "Lançamento Manual",
        clientId: "manual",
        clientName: formData.clientName,
        items: [],
        totalItems: formData.subtotal,
        ipiPercent: 0,
        ipiValue: 0,
        shipping: 0,
        finalTotal: formData.total,
        paymentType: formData.paymentType as any,
        paymentDetails: "Lançamento manual de valor fixo",
        installmentsCount: formData.installmentsCount,
        expectedPaymentDate: formData.expectedPaymentDate,
        actualPaymentDate: formData.actualPaymentDate,
        installments: formData.paymentType === 'installments' ? Array.from({ length: formData.installmentsCount }, (_, i) => ({
          number: i + 1,
          expectedDate: formData.expectedPaymentDate,
          actualDate: formData.actualPaymentDate,
          value: formData.total / formData.installmentsCount
        })) : [],
        occurrences: formData.occurrences ? [{
          number: "1",
          date: new Date().toISOString().split('T')[0],
          user: "Sistema",
          text: formData.occurrences
        }] : [],
      });

      toast({
        title: "Sucesso!",
        description: "Pedido cadastrado manualmente.",
      });
      onComplete();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao salvar pedido.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="clientName" className="text-[#181499] font-bold">Nome do Cliente</Label>
          <Input 
            id="clientName" 
            required 
            value={formData.clientName}
            onChange={(e) => setFormData({...formData, clientName: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="clientDoc" className="text-[#181499] font-bold">CPF / CNPJ</Label>
          <Input 
            id="clientDoc" 
            required 
            value={formData.clientDocument}
            onChange={handleDocumentChange}
            placeholder="000.000.000-00 ou 00.000.000/0000-00"
          />
        </div>
      </div>

      <div className="space-y-4 border-t pt-4">
        <h3 className="font-bold text-[#181499] uppercase text-sm">Pagamento</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[#181499] font-bold">Tipo de Pagamento</Label>
            <Select 
              value={formData.paymentType} 
              onValueChange={(val: any) => setFormData({...formData, paymentType: val})}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">À Vista</SelectItem>
                <SelectItem value="installments">Parcelado</SelectItem>
                <SelectItem value="custom">Personalizado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.paymentType === 'installments' && (
            <div className="space-y-2">
              <Label className="text-[#181499] font-bold">Nº de Parcelas</Label>
              <Input 
                type="number"
                value={formData.installmentsCount || ""}
                onChange={(e) => setFormData({...formData, installmentsCount: Number(e.target.value)})}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-[#181499] font-bold">Previsão de Pagamento</Label>
            <Input 
              type="date"
              value={formData.expectedPaymentDate}
              onChange={(e) => setFormData({...formData, expectedPaymentDate: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[#181499] font-bold">Data de Pagamento</Label>
            <Input 
              type="date"
              value={formData.actualPaymentDate}
              onChange={(e) => setFormData({...formData, actualPaymentDate: e.target.value})}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t pt-4">
        <div className="space-y-2">
          <Label htmlFor="subtotal" className="text-[#181499] font-bold">Subtotal (R$)</Label>
          <Input 
            id="subtotal" 
            type="number" 
            step="0.01" 
            required
            value={formData.subtotal}
            onChange={(e) => {
              const val = Number(e.target.value);
              setFormData({...formData, subtotal: val, total: val - formData.discount});
            }}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="discount" className="text-[#181499] font-bold">Desconto (R$)</Label>
          <Input 
            id="discount" 
            type="number" 
            step="0.01"
            value={formData.discount}
            onChange={(e) => {
              const val = Number(e.target.value);
              setFormData({...formData, discount: val, total: formData.subtotal - val});
            }}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="total" className="text-[#181499] font-bold">Total Final (R$)</Label>
          <Input 
            id="total" 
            type="number" 
            step="0.01" 
            readOnly 
            className="bg-muted font-bold text-[#00114b]"
            value={formData.total}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="occurrences" className="text-[#181499] font-bold">Observações / Ocorrências</Label>
        <Textarea 
          id="occurrences"
          value={formData.occurrences}
          onChange={(e) => setFormData({...formData, occurrences: e.target.value})}
        />
      </div>

      <Button type="submit" className="w-full bg-[#5ac0ea] hover:bg-[#5ac0ea]/90 text-[#00114b] font-bold" disabled={loading}>
        {loading ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
        Cadastrar Pedido
      </Button>
    </form>
  );
}

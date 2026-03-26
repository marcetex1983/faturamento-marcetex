"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { saveClient, MarcetexClient } from "@/lib/marcetex-store";
import { useToast } from "@/hooks/use-toast";
import { Save, Loader2, Plus, Trash2, XCircle } from "lucide-react";

export function ClientForm({ onComplete }: { onComplete: () => void }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [searchingCep, setSearchingCep] = useState(false);
  const [formData, setFormData] = useState<Omit<MarcetexClient, 'id' | 'createdAt'>>({
    name: "",
    document: "",
    stateRegistration: "",
    contactName: "",
    email: "",
    phone: "",
    additionalContacts: [],
    cep: "",
    address: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    hasCutoffDate: false,
    cutoffDate: "",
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
    setFormData({ ...formData, document: masked });
  };

  const handleCepBlur = async () => {
    const cep = formData.cep?.replace(/\D/g, "");
    if (cep && cep.length === 8) {
      setSearchingCep(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();
        if (!data.erro) {
          setFormData(prev => ({
            ...prev,
            address: data.logradouro,
            neighborhood: data.bairro,
            city: data.localidade,
            state: data.uf,
          }));
        } else {
          toast({ title: "CEP não encontrado", variant: "destructive" });
        }
      } catch (error) {
        toast({ title: "Erro ao buscar CEP", variant: "destructive" });
      } finally {
        setSearchingCep(false);
      }
    }
  };

  const addContact = () => {
    setFormData(prev => ({
      ...prev,
      additionalContacts: [...(prev.additionalContacts || []), { name: '', email: '', phone: '' }]
    }));
  };

  const removeContact = (index: number) => {
    setFormData(prev => ({
      ...prev,
      additionalContacts: prev.additionalContacts?.filter((_, i) => i !== index)
    }));
  };

  const updateContact = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      additionalContacts: prev.additionalContacts?.map((c, i) => 
        i === index ? { ...c, [field]: value } : c
      )
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveClient(formData);
      toast({ title: "Sucesso!", description: "Cliente cadastrado com sucesso." });
      onComplete();
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao salvar cliente.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nome / Razão Social</Label>
          <Input 
            id="name" 
            required 
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="document">CPF / CNPJ</Label>
          <Input 
            id="document" 
            required 
            value={formData.document}
            onChange={handleDocumentChange}
            placeholder="000.000.000-00 ou 00.000.000/0000-00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="stateRegistration">Inscrição Estadual</Label>
          <Input 
            id="stateRegistration" 
            value={formData.stateRegistration}
            onChange={(e) => setFormData({...formData, stateRegistration: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contactName">Nome do Contato Principal</Label>
          <Input 
            id="contactName" 
            value={formData.contactName}
            onChange={(e) => setFormData({...formData, contactName: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Telefone de Contato</Label>
          <Input 
            id="phone" 
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input 
            id="email" 
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
        </div>

        <div className="md:col-span-2 space-y-4 pt-2">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider">Contatos Adicionais</h3>
          </div>
          
          <div className="space-y-4">
            {formData.additionalContacts?.map((contact, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end animate-in fade-in slide-in-from-top-1 border p-3 rounded-md bg-muted/20 relative">
                <div className="md:col-span-4 space-y-1">
                  <Label className="text-[10px] text-muted-foreground uppercase">Nome do Contato</Label>
                  <Input 
                    className="h-9"
                    placeholder="Nome"
                    value={contact.name}
                    onChange={(e) => updateContact(index, 'name', e.target.value)}
                  />
                </div>
                <div className="md:col-span-4 space-y-1">
                  <Label className="text-[10px] text-muted-foreground uppercase">E-mail</Label>
                  <Input 
                    className="h-9"
                    type="email"
                    placeholder="exemplo@email.com"
                    value={contact.email}
                    onChange={(e) => updateContact(index, 'email', e.target.value)}
                  />
                </div>
                <div className="md:col-span-3 space-y-1">
                  <Label className="text-[10px] text-muted-foreground uppercase">Telefone</Label>
                  <Input 
                    className="h-9"
                    placeholder="(00) 00000-0000"
                    value={contact.phone}
                    onChange={(e) => updateContact(index, 'phone', e.target.value)}
                  />
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => {
                      if (confirm("Deseja realmente remover este contato adicional?")) {
                        removeContact(index);
                      }
                    }}
                    className="h-9 w-9 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}

            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={addContact}
              className="w-full h-10 border-dashed border-2 text-[#00114b] border-primary/30 hover:bg-primary/5 gap-2"
            >
              <Plus className="h-4 w-4" />
              Adicionar Contato Adicional
            </Button>
          </div>
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="text-sm font-semibold mb-4 text-secondary uppercase tracking-wider">Endereço de Faturamento</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="cep">CEP</Label>
            <div className="relative">
              <Input 
                id="cep" 
                value={formData.cep}
                onBlur={handleCepBlur}
                onChange={(e) => setFormData({...formData, cep: e.target.value})}
                placeholder="00000-000"
              />
              {searchingCep && <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
          </div>
          <div className="md:col-span-2 space-y-2">
            <Label htmlFor="address">Logradouro</Label>
            <Input 
              id="address" 
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="number">Número</Label>
            <Input 
              id="number" 
              value={formData.number}
              onChange={(e) => setFormData({...formData, number: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="complement">Complemento</Label>
            <Input 
              id="complement" 
              value={formData.complement}
              onChange={(e) => setFormData({...formData, complement: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="neighborhood">Bairro</Label>
            <Input 
              id="neighborhood" 
              value={formData.neighborhood}
              onChange={(e) => setFormData({...formData, neighborhood: e.target.value})}
            />
          </div>
          <div className="md:col-span-2 space-y-2">
            <Label htmlFor="city">Cidade</Label>
            <Input 
              id="city" 
              value={formData.city}
              onChange={(e) => setFormData({...formData, city: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="state">Estado (UF)</Label>
            <Input 
              id="state" 
              value={formData.state}
              onChange={(e) => setFormData({...formData, state: e.target.value})}
            />
          </div>
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="text-sm font-semibold mb-4 text-secondary uppercase tracking-wider">Data de Corte</h3>
        <div className="space-y-4 bg-muted/20 p-4 rounded-md border">
          <div className="flex flex-col space-y-2">
            <Label>Possui data de corte?</Label>
            <RadioGroup 
              value={formData.hasCutoffDate ? "yes" : "no"} 
              onValueChange={(val) => setFormData({ ...formData, hasCutoffDate: val === "yes", cutoffDate: val === "no" ? "" : formData.cutoffDate })}
              className="flex items-center gap-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="cutoff-no" />
                <Label htmlFor="cutoff-no" className="font-normal cursor-pointer">Não</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="cutoff-yes" />
                <Label htmlFor="cutoff-yes" className="font-normal cursor-pointer">Sim</Label>
              </div>
            </RadioGroup>
          </div>

          {formData.hasCutoffDate && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
              <Label htmlFor="cutoffDate">Data de Corte (aa/mm/aaaa)</Label>
              <Input 
                id="cutoffDate" 
                placeholder="Ex: 10/05/2024"
                value={formData.cutoffDate}
                onChange={(e) => setFormData({...formData, cutoffDate: e.target.value})}
              />
              <p className="text-[10px] text-muted-foreground italic">Preencha manualmente a data de corte do cliente.</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Button 
          type="button" 
          variant="destructive" 
          className="flex-1 py-6 font-bold shadow-md text-[#00114b]" 
          onClick={onComplete}
          disabled={loading}
        >
          <XCircle className="mr-2 h-4 w-4" />
          Cancelar
        </Button>
        <Button type="submit" className="flex-[2] bg-primary hover:bg-primary/90 text-[#00114b] py-6 font-bold shadow-md" disabled={loading}>
          {loading ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
          Salvar Cliente
        </Button>
      </div>
    </form>
  );
}

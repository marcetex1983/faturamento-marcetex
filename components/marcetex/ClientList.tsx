
"use client";

import { MarcetexClient, deleteClient } from "@/lib/marcetex-store";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, User, Phone, Mail, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { 
  Collapsible, 
  CollapsibleContent, 
  CollapsibleTrigger 
} from "@/components/ui/collapsible";

export function ClientList({ clients, onRefresh }: { clients: MarcetexClient[], onRefresh: () => void }) {
  const { toast } = useToast();
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setOpenItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDelete = async (id: string) => {
    if (confirm("Deseja realmente excluir este cliente?")) {
      await deleteClient(id);
      toast({ title: "Cliente removido" });
      onRefresh();
    }
  };

  if (clients.length === 0) {
    return (
      <div className="text-center py-20 bg-card rounded-lg border border-dashed">
        <User className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">Nenhum cliente cadastrado</h3>
        <p className="text-muted-foreground">Comece cadastrando seu primeiro cliente no botão acima.</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10"></TableHead>
            <TableHead>Nome / Razão Social</TableHead>
            <TableHead>CPF / CNPJ</TableHead>
            <TableHead>Contato Principal</TableHead>
            <TableHead>Localização</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <Collapsible
              key={client.id}
              asChild
              open={openItems[client.id!] || false}
              onOpenChange={() => toggleItem(client.id!)}
            >
              <>
                <TableRow className="group">
                  <TableCell>
                    {client.additionalContacts && client.additionalContacts.length > 0 && (
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          {openItems[client.id!] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                      </CollapsibleTrigger>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{client.name}</TableCell>
                  <TableCell>{client.document}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 text-xs">
                      {client.contactName && <div className="font-semibold text-primary">{client.contactName}</div>}
                      {client.phone && <div className="flex items-center gap-1 text-muted-foreground"><Phone className="h-3 w-3" /> {client.phone}</div>}
                      {client.email && <div className="flex items-center gap-1 text-muted-foreground"><Mail className="h-3 w-3" /> {client.email}</div>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-xs">
                      {client.city} - {client.state}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(client.id!)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
                {client.additionalContacts && client.additionalContacts.length > 0 && (
                  <CollapsibleContent asChild>
                    <TableRow className="bg-muted/30">
                      <TableCell></TableCell>
                      <TableCell colSpan={5}>
                        <div className="py-2 pl-4 border-l-2 border-primary/20 space-y-2">
                          <p className="text-[10px] uppercase font-bold text-muted-foreground mb-2">Contatos Adicionais</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {client.additionalContacts.map((contact, i) => (
                              <div key={i} className="flex flex-col border p-2 rounded bg-white/50 space-y-1">
                                <span className="text-xs font-bold text-primary">{contact.name || "Sem nome"}</span>
                                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                                  <Mail className="h-2.5 w-2.5" />
                                  <span>{contact.email || "-"}</span>
                                </div>
                                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                                  <Phone className="h-2.5 w-2.5" />
                                  <span>{contact.phone || "-"}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  </CollapsibleContent>
                )}
              </>
            </Collapsible>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

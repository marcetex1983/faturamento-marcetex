"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUp, Loader2, FileCheck, AlertCircle } from "lucide-react";
import { extractOrderDataFromPdf } from "@/ai/flows/extract-order-data-from-pdf-flow";
import { saveOrder } from "@/lib/marcetex-store";
import { useToast } from "@/hooks/use-toast";

export function OrderUploader({ onComplete }: { onComplete: () => void }) {
  const [isExtracting, setIsExtracting] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast({
        title: "Erro de arquivo",
        description: "Por favor, envie apenas arquivos PDF.",
        variant: "destructive",
      });
      return;
    }

    setIsExtracting(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        
        try {
          const extractedData = await extractOrderDataFromPdf({ pdfDataUri: base64 });
          await saveOrder(extractedData);
          
          toast({
            title: "Pedido Importado!",
            description: `Pedido de ${extractedData.client.name} foi cadastrado com sucesso.`,
          });
          onComplete();
        } catch (error) {
          console.error("Extraction error:", error);
          toast({
            title: "Erro na extração",
            description: "Não conseguimos ler os dados deste PDF. Verifique o formato.",
            variant: "destructive",
          });
        } finally {
          setIsExtracting(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setIsExtracting(false);
      toast({
        title: "Erro de processamento",
        description: "Ocorreu um erro ao processar o arquivo.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="border-dashed border-2 bg-accent/5 transition-colors hover:bg-accent/10">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <FileUp className="w-6 h-6 text-primary" />
          Importar Pedido via PDF
        </CardTitle>
        <CardTitle className="text-sm font-bold text-secondary">PDF</CardTitle>
        <CardDescription>
          Arraste seu PDF aqui ou clique para selecionar
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center p-8 gap-4">
        <div className="relative group cursor-pointer">
          <input
            type="file"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            onChange={handleFileUpload}
            accept=".pdf"
            disabled={isExtracting}
          />
          <Button 
            variant="outline" 
            size="lg" 
            className="w-full flex gap-2 border-primary text-[#00114b] font-bold hover:bg-primary/5"
            disabled={isExtracting}
          >
            {isExtracting ? (
              <>
                <Loader2 className="animate-spin" />
                Extraindo dados com IA...
              </>
            ) : (
              <>
                <FileCheck className="w-5 h-5" />
                Selecionar PDF
              </>
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          O sistema extrairá automaticamente cliente, produtos e valores.
        </p>
      </CardContent>
    </Card>
  );
}
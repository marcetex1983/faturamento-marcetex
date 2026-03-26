'use server';
/**
 * @fileOverview Um fluxo Genkit para extrair dados de pedidos de um arquivo PDF.
 *
 * - extractOrderDataFromPdf - Uma função para iniciar o processo de extração de dados.
 * - ExtractOrderDataFromPdfInput - O tipo de entrada para a função extractOrderDataFromPdf.
 * - ExtractOrderDataFromPdfOutput - O tipo de saída para a função extractOrderDataFromPdf.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExtractOrderDataFromPdfInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "O conteúdo do arquivo PDF do pedido, como uma URI de dados que deve incluir um tipo MIME e usar codificação Base64. Formato esperado: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractOrderDataFromPdfInput = z.infer<typeof ExtractOrderDataFromPdfInputSchema>;

const ExtractOrderDataFromPdfOutputSchema = z.object({
  client: z.object({
    name: z.string().describe('Nome completo do cliente.'),
    document: z.string().describe('CPF ou CNPJ do cliente.'),
    address: z.string().describe('Endereço completo do cliente.'),
    phone: z.string().describe('Número de telefone do cliente.'),
    email: z.string().describe('Endereço de e-mail do cliente ou vazio se não encontrado.'),
  }).describe('Informações detalhadas do cliente.'),
  products: z.array(
    z.object({
      name: z.string().describe('Nome do produto.'),
      quantity: z.number().describe('Quantidade do produto.'),
      unitPrice: z.number().describe('Preço unitário do produto.'),
      totalPrice: z.number().describe('Preço total do produto.'),
    })
  ).describe('Lista de produtos no pedido.'),
  values: z.object({
    subtotal: z.number().describe('Subtotal do pedido.'),
    discount: z.number().describe('Valor total do desconto.'),
    total: z.number().describe('Valor total do pedido.'),
  }).describe('Informações financeiras do pedido.'),
  paymentMethods: z.array(
    z.object({
      method: z.string().describe('Método de pagamento.'),
      details: z.string().describe('Detalhes do pagamento.'),
    })
  ).describe('Detalhes dos métodos de pagamento.'),
  occurrences: z.string().describe('Observações ou ocorrências.'),
}).describe('Dados extraídos do pedido.');
export type ExtractOrderDataFromPdfOutput = z.infer<typeof ExtractOrderDataFromPdfOutputSchema>;

export async function extractOrderDataFromPdf(input: ExtractOrderDataFromPdfInput): Promise<ExtractOrderDataFromPdfOutput> {
  return extractOrderDataFromPdfFlow(input);
}

const extractOrderDataPrompt = ai.definePrompt({
  name: 'extractOrderDataPrompt',
  model: 'googleai/gemini-1.5-flash',
  input: { schema: ExtractOrderDataFromPdfInputSchema },
  output: { schema: ExtractOrderDataFromPdfOutputSchema },
  prompt: `Extraia os dados deste PDF de pedido. 
Seja preciso com valores numéricos e nomes de produtos. 
Se o e-mail não for encontrado, retorne uma string vazia no campo correspondente, não tente inventar um e-mail.

PDF: {{media url=pdfDataUri}}`,
});

const extractOrderDataFromPdfFlow = ai.defineFlow(
  {
    name: 'extractOrderDataFromPdfFlow',
    inputSchema: ExtractOrderDataFromPdfInputSchema,
    outputSchema: ExtractOrderDataFromPdfOutputSchema,
  },
  async (input) => {
    const { output } = await extractOrderDataPrompt(input);
    return output!;
  }
);

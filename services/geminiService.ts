
import { GoogleGenAI } from "@google/genai";
import { Sale } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMarketingMessage = async (remaining: number, productName: string, productCode: string): Promise<string> => {
  try {
    const prompt = `
      Atue como um especialista em copywriting para vendas no WhatsApp.
      Estou vendendo um produto: "${productName}" (Código: ${productCode}).
      Temos uma meta de vender 100 unidades.
      Atualmente, restam apenas ${remaining} unidades.
      
      Gere uma mensagem curta, urgente e persuasiva para eu postar nos meus Status do WhatsApp ou enviar em grupos.
      Use emojis. A mensagem deve criar senso de escassez.
      Mencione o nome do produto.
      Não use hashtags.
      A mensagem deve ser em Português do Brasil.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || `🔥 Atenção! Só restam ${remaining} unidades do ${productName}. Garanta o seu agora!`;
  } catch (error) {
    console.error("Erro ao gerar mensagem:", error);
    return `Últimas ${remaining} unidades do ${productName} disponíveis! Garanta já o seu.`;
  }
};

export const generateCustomerMessage = async (sale: Sale, productName: string, productCode: string): Promise<string> => {
  // Note: This function is kept for advanced usage, but the frontend currently uses a template for speed.
  try {
    const prompt = `
      Crie uma mensagem curta de confirmação de pedido para WhatsApp.
      Cliente: ${sale.customerName}
      Produto: ${productName} (Cód: ${productCode})
      Qtd: ${sale.quantity}
      Envio: ${sale.shippingMethod}
      Pagamento: ${sale.paymentMethod}
      
      Confirme o pedido e agradeça. Português do Brasil.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || `Olá ${sale.customerName}, seu pedido de ${sale.quantity}x ${productName} foi confirmado!`;
  } catch (error) {
    return `Olá ${sale.customerName}, confirmamos seu pedido.`;
  }
};

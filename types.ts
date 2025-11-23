
export enum ShippingMethod {
  PICKUP = 'Retirada em Mãos',
  CORREIOS = 'Correios',
  MOTOBOY = 'Motoboy',
  TRANSPORTADORA = 'Transportadora',
  DIGITAL = 'Envio Digital'
}

export enum PaymentMethod {
  PIX = 'PIX',
  CREDIT_CARD = 'Cartão de Crédito',
  DEBIT_CARD = 'Cartão de Débito',
  CASH = 'Dinheiro',
  LINK = 'Link de Pagamento'
}

export interface Sale {
  id: string;
  customerName: string;
  whatsapp: string;
  quantity: number;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  timestamp: number;
  notes?: string;
  status: 'pending' | 'paid' | 'delivered';
}

export const MAX_ITEMS = 100;

export interface CampaignConfig {
  productName: string;
  productCode: string;
  pricePerUnit: number;
  productImage?: string; // Base64 string for the image
}

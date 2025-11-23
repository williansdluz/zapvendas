
import React from 'react';
import { Sale } from '../types';
import { MessageCircle, CheckCircle, Package, Truck, Trash2, CreditCard } from 'lucide-react';

interface SalesListProps {
  sales: Sale[];
  productName: string;
  productCode: string;
  pricePerUnit: number;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

export const SalesList: React.FC<SalesListProps> = ({ sales, productName, productCode, pricePerUnit, onDelete, onToggleStatus }) => {
  
  const handleWhatsappClick = async (sale: Sale) => {
    const totalValue = (sale.quantity * pricePerUnit).toFixed(2);

    // Basic Template Message
    let message = `Olá *${sale.customerName}*! 👋%0A%0A` +
               `Recebemos seu pedido com sucesso! ✅%0A%0A` +
               `🛍️ *Produto:* ${productName}%0A` +
               `🔖 *Cód:* ${productCode}%0A` +
               `📦 *Quantidade:* ${sale.quantity}%0A` +
               `🚚 *Envio:* ${sale.shippingMethod}%0A` +
               `💳 *Pagamento:* ${sale.paymentMethod}%0A` +
               `💰 *Valor Total:* R$ ${totalValue}%0A%0A` +
               `Está tudo certo com seu pedido? Aguardo sua confirmação!`;

    // Try to generate a more personalized message if API key exists (simple enhancement)
    if (process.env.API_KEY) {
        // In a real scenario we might await this, but for UX responsiveness we use the template 
        // as the base and let the AI generate "marketing" texts elsewhere.
        // However, if we want the AI to write THIS specific message, we'd need to async/await it 
        // which might trigger popup blockers. We'll stick to the robust template for the "Click to Chat" action.
    }

    // Clean phone number
    const phone = sale.whatsapp.replace(/\D/g, '');
    const url = `https://wa.me/${phone}?text=${message}`; 
    window.open(url, '_blank');
  };

  if (sales.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
        <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-500">Nenhuma venda registrada ainda.</p>
        <p className="text-sm text-slate-400 mt-1">Clique em "+ Nova Venda" para começar.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Cliente</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Detalhes</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.map((sale) => (
              <tr key={sale.id} className="hover:bg-slate-50 transition">
                <td className="px-6 py-4">
                  <div className="font-medium text-slate-900">{sale.customerName}</div>
                  <div className="text-sm text-slate-400">{sale.whatsapp}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <span className="inline-flex w-fit items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                      {sale.quantity} itens
                    </span>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Truck size={12} /> {sale.shippingMethod}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <CreditCard size={12} /> {sale.paymentMethod}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                   <button 
                    onClick={() => onToggleStatus(sale.id)}
                    className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md transition border ${
                      sale.status === 'paid' 
                        ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' 
                        : 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100'
                    }`}
                   >
                     {sale.status === 'paid' ? (
                       <><CheckCircle size={12} /> Pago</>
                     ) : (
                       <><div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" /> Pendente</>
                     )}
                   </button>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => handleWhatsappClick(sale)}
                      className="text-green-600 hover:bg-green-50 p-2 rounded-lg transition border border-transparent hover:border-green-100"
                      title="Enviar confirmação no WhatsApp"
                    >
                      <MessageCircle size={18} />
                    </button>
                    <button 
                      onClick={() => onDelete(sale.id)}
                      className="text-red-400 hover:bg-red-50 p-2 rounded-lg transition border border-transparent hover:border-red-100"
                      title="Excluir venda"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

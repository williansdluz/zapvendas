
import React, { useState } from 'react';
import { Plus, X, DollarSign, Package } from 'lucide-react';
import { ShippingMethod, PaymentMethod, Sale } from '../types';

interface AddSaleFormProps {
  remainingStock: number;
  onAddSale: (sale: Omit<Sale, 'id' | 'timestamp' | 'status'>) => void;
  onClose: () => void;
  productName: string;
  productCode: string;
  pricePerUnit: number;
  productImage?: string;
}

export const AddSaleForm: React.FC<AddSaleFormProps> = ({ remainingStock, onAddSale, onClose, productName, productCode, pricePerUnit, productImage }) => {
  const [customerName, setCustomerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>(ShippingMethod.PICKUP);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.PIX);

  const totalValue = quantity * pricePerUnit;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity > remainingStock) {
      alert(`Erro: Só restam ${remainingStock} itens.`);
      return;
    }
    onAddSale({
      customerName,
      whatsapp,
      quantity,
      shippingMethod,
      paymentMethod
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in-up flex flex-col max-h-[90vh]">
        <div className="bg-green-600 p-4 flex justify-between items-center text-white flex-shrink-0">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Plus size={20} /> Nova Venda
          </h2>
          <button onClick={onClose} className="hover:bg-green-700 p-1 rounded-full transition">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4 flex gap-3 items-center">
             <div className="w-16 h-16 bg-white rounded-md border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                {productImage ? (
                  <img src={productImage} alt="Produto" className="w-full h-full object-cover" />
                ) : (
                  <Package className="text-slate-300" />
                )}
             </div>
             <div>
                <p className="text-xs text-slate-500 uppercase font-bold">Produto</p>
                <p className="text-sm font-medium text-slate-800 leading-tight">{productName}</p>
                <p className="text-xs text-slate-400">Cód: {productCode}</p>
             </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Cliente</label>
            <input 
              required
              type="text" 
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
              placeholder="Ex: João Silva"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">WhatsApp (apenas números)</label>
            <input 
              required
              type="tel" 
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
              placeholder="Ex: 5511999999999"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ''))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Quantidade</label>
              <input 
                required
                type="number" 
                min="1"
                max={remainingStock}
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
              <p className="text-xs text-slate-500 mt-1">Disp: {remainingStock}</p>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Valor Total</label>
                <div className="w-full bg-slate-100 border border-slate-300 rounded-lg px-4 py-2 text-slate-600 font-bold flex items-center">
                   <span className="text-xs mr-1">R$</span> {totalValue.toFixed(2)}
                </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Forma de Envio</label>
              <select 
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition text-sm"
                value={shippingMethod}
                onChange={(e) => setShippingMethod(e.target.value as ShippingMethod)}
              >
                {Object.values(ShippingMethod).map((method) => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Pagamento</label>
              <select 
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition text-sm"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              >
                {Object.values(PaymentMethod).map((method) => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 pb-2">
            <button 
              type="submit" 
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition shadow-lg shadow-green-600/20 active:scale-[0.98] flex justify-center items-center gap-2"
            >
              <DollarSign size={18} /> Confirmar Venda
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

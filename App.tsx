import React, { useState, useEffect } from 'react';
import { ShoppingBag, Users, CheckCircle, AlertTriangle, Wand2, Share2, Award, Settings, Phone, Download, X, Edit3, Save, Image as ImageIcon, UploadCloud, Lock, Clock, CreditCard, ShieldCheck, MoreVertical, Share as ShareIcon, ArrowUpCircle } from 'lucide-react';
import { MAX_ITEMS, Sale, CampaignConfig } from './types';
import { StatCard } from './components/StatCard';
import { SalesList } from './components/SalesList';
import { AddSaleForm } from './components/AddSaleForm';
import { generateMarketingMessage } from './services/geminiService';

// --- TRIAL CONSTANTS ---
const TRIAL_DAYS = 10;
const PRO_PRICE = "29,90"; // Mock price

export default function App() {
  // --- State: Sales Data ---
  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('zapvendas_sales');
    return saved ? JSON.parse(saved) : [];
  });

  // --- State: Campaign Config ---
  const [config, setConfig] = useState<CampaignConfig>(() => {
    const saved = localStorage.getItem('zapvendas_config');
    return saved ? JSON.parse(saved) : {
      productName: 'Kit Promocional Exclusivo',
      productCode: 'KIT-001',
      pricePerUnit: 0,
      productImage: ''
    };
  });

  // --- State: UI Control ---
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  // --- State: Trial / Licensing ---
  const [isLocked, setIsLocked] = useState(false);
  const [daysRemaining, setDaysRemaining] = useState(TRIAL_DAYS);
  const [isPremium, setIsPremium] = useState(false);

  // --- Effect: Check Trial Logic on Mount ---
  useEffect(() => {
    const checkTrialStatus = () => {
      // Check if user has already paid (simulated)
      const premiumStatus = localStorage.getItem('zapvendas_is_premium') === 'true';
      setIsPremium(premiumStatus);
      if (premiumStatus) return;

      // Check installation date
      let installDateStr = localStorage.getItem('zapvendas_install_date');
      
      if (!installDateStr) {
        // First access: set the date
        installDateStr = Date.now().toString();
        localStorage.setItem('zapvendas_install_date', installDateStr);
      }

      const installDate = parseInt(installDateStr);
      const now = Date.now();
      const msPerDay = 24 * 60 * 60 * 1000;
      
      // Calculate days passed
      const daysPassed = (now - installDate) / msPerDay;
      const remaining = Math.max(0, Math.ceil(TRIAL_DAYS - daysPassed));

      setDaysRemaining(remaining);

      if (daysPassed >= TRIAL_DAYS) {
        setIsLocked(true);
      }
    };

    checkTrialStatus();
  }, []);

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem('zapvendas_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('zapvendas_config', JSON.stringify(config));
  }, [config]);

  // --- Derived State ---
  const totalSold = sales.reduce((acc, curr) => acc + curr.quantity, 0);
  const remaining = MAX_ITEMS - totalSold;
  const progress = (totalSold / MAX_ITEMS) * 100;
  const isGoalReached = totalSold >= MAX_ITEMS;
  const totalRevenue = sales.reduce((acc, curr) => acc + (curr.quantity * config.pricePerUnit), 0);

  // --- Handlers ---
  const handleAddSale = (newSaleData: Omit<Sale, 'id' | 'timestamp' | 'status'>) => {
    const newSale: Sale = {
      ...newSaleData,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      status: 'pending'
    };
    setSales(prev => [newSale, ...prev]);
  };

  const handleDeleteSale = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta venda?')) {
      setSales(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleToggleStatus = (id: string) => {
    setSales(prev => prev.map(s => 
      s.id === id ? { ...s, status: s.status === 'paid' ? 'pending' : 'paid' } : s
    ));
  };

  const handleGenerateAiPost = async () => {
    setIsGeneratingAi(true);
    setAiMessage(null);
    const msg = await generateMarketingMessage(remaining, config.productName, config.productCode);
    setAiMessage(msg);
    setIsGeneratingAi(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Texto copiado para a área de transferência!');
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setIsConfigModalOpen(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig(prev => ({ ...prev, productImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setConfig(prev => ({ ...prev, productImage: '' }));
  };

  const handleSimulatePayment = () => {
    if (window.confirm(`Simular pagamento de R$ ${PRO_PRICE} para desbloquear o sistema?`)) {
      localStorage.setItem('zapvendas_is_premium', 'true');
      setIsPremium(true);
      setIsLocked(false);
      alert('Pagamento confirmado! O sistema foi desbloqueado permanentemente.');
    }
  };

  const handleShareApp = () => {
    const url = window.location.href;
    const text = `🚀 *Controle de Vendas 100 Itens*\n\nEstou usando esse sistema para gerenciar as vendas do ${config.productName}. É muito prático!\n\n📲 *Acesse e instale agora:*\n${url}\n\n(Funciona como um App no seu celular)`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // --- LOCK SCREEN RENDER ---
  if (isLocked && !isPremium) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white text-center">
        <div className="bg-white/10 p-6 rounded-full mb-6 backdrop-blur-sm animate-pulse">
          <Lock size={64} className="text-red-400" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Período de Teste Expirado</h1>
        <p className="text-slate-300 max-w-md mb-8">
          Seus {TRIAL_DAYS} dias de teste gratuito acabaram. Para continuar controlando suas vendas e atingir a meta, adquira a versão completa.
        </p>
        
        <div className="bg-white text-slate-900 rounded-xl p-6 w-full max-w-sm mb-6 shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
            <span className="font-semibold text-lg">Licença Vitalícia</span>
            <span className="font-bold text-2xl text-green-600">R$ {PRO_PRICE}</span>
          </div>
          <ul className="text-left space-y-3 mb-6">
            <li className="flex items-center gap-2 text-sm"><CheckCircle size={16} className="text-green-500"/> Acesso ilimitado</li>
            <li className="flex items-center gap-2 text-sm"><CheckCircle size={16} className="text-green-500"/> Integração com WhatsApp</li>
            <li className="flex items-center gap-2 text-sm"><CheckCircle size={16} className="text-green-500"/> Inteligência Artificial</li>
            <li className="flex items-center gap-2 text-sm"><CheckCircle size={16} className="text-green-500"/> Suporte Técnico</li>
          </ul>
          <button 
            onClick={handleSimulatePayment}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            <CreditCard size={20} /> Pagar e Desbloquear
          </button>
        </div>
        
        <p className="text-xs text-slate-500">ID de Instalação: {localStorage.getItem('zapvendas_install_date')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      
      {/* Trial Banner */}
      {!isPremium && (
        <div className={`${daysRemaining <= 3 ? 'bg-red-600' : 'bg-indigo-600'} text-white text-xs font-bold py-2 px-4 text-center flex justify-between items-center sticky top-0 z-50 shadow-md`}>
          <div className="flex items-center gap-2">
            <Clock size={14} />
            <span>
              {daysRemaining === 0 
                ? 'Último dia de teste!' 
                : `Demonstração: ${daysRemaining} dias restantes.`}
            </span>
          </div>
          <button 
            onClick={handleSimulatePayment}
            className="bg-white text-slate-900 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider hover:bg-slate-100 transition shadow-sm"
          >
            Assinar
          </button>
        </div>
      )}

      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-emerald-600 text-white pb-24 relative overflow-hidden shadow-lg transition-all">
        {/* Background Graphic */}
        <div className="absolute top-0 right-0 p-10 opacity-10">
          <ShoppingBag size={150} />
        </div>
        
        {/* Top Bar */}
        <div className="container mx-auto px-4 py-4 flex justify-between items-center relative z-10">
          <div className="flex items-center gap-2">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm border border-white/10">
              <ShoppingBag size={24} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">ZapVendas</span>
            {isPremium && <ShieldCheck size={16} className="text-yellow-400" />}
          </div>
          <div className="flex gap-2">
             <button 
              onClick={handleShareApp}
              className="p-2 bg-green-500/80 hover:bg-green-500 rounded-full transition flex items-center gap-1 text-xs font-bold px-3 backdrop-blur-md shadow-sm border border-green-400"
            >
              <Share2 size={16} /> <span className="hidden sm:inline">Compartilhar</span>
            </button>
            <button 
              onClick={() => setIsInstallModalOpen(true)}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition backdrop-blur-md border border-white/10"
              title="Instalar Aplicativo"
            >
              <Download size={20} />
            </button>
            <button 
              onClick={() => setIsConfigModalOpen(true)}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition backdrop-blur-md border border-white/10"
              title="Configurações"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Main Header Content */}
        <div className="container mx-auto px-4 pt-4 pb-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            
            {config.productImage && (
              <div className="w-24 h-24 sm:w-32 sm:h-32 mx-auto mb-4 bg-white p-1 rounded-2xl shadow-xl rotate-3 hover:rotate-0 transition-transform duration-500 ease-out">
                <img 
                  src={config.productImage} 
                  alt="Produto" 
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
            )}

            <h1 className="text-3xl font-bold mb-2 text-white drop-shadow-sm">{config.productName}</h1>
            <div className="flex justify-center items-center gap-2 mb-6">
              <span className="text-green-100 text-xs sm:text-sm bg-green-800/40 backdrop-blur-sm px-4 py-1.5 rounded-full border border-green-400/30">
                Meta: {MAX_ITEMS} | Valor: R$ {config.pricePerUnit.toFixed(2)}
              </span>
            </div>

            {isGoalReached ? (
              <div className="animate-bounce mb-4 bg-yellow-400 text-yellow-900 inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-xl border-4 border-yellow-200">
                <Award size={24} /> META ATINGIDA!
              </div>
            ) : (
              <p className="text-green-50 mb-3 font-medium text-lg">
                Restam <span className="font-bold text-white text-2xl mx-1">{remaining}</span> unidades
              </p>
            )}
            
            {/* Progress Bar */}
            <div className="relative h-8 bg-black/20 rounded-full overflow-hidden backdrop-blur-sm border border-white/10 shadow-inner max-w-md mx-auto group">
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-yellow-400 via-yellow-300 to-orange-400 transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              >
                 <div className="absolute top-0 right-0 bottom-0 w-full bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.3)_50%,transparent_75%)] bg-[length:20px_20px] animate-[pulse_2s_ease-in-out_infinite]"></div>
              </div>
              <span className="absolute inset-0 flex items-center justify-center text-xs font-bold shadow-sm text-slate-900 group-hover:scale-105 transition-transform">
                {totalSold} VENDIDOS ({progress.toFixed(0)}%)
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 -mt-16 relative z-10 space-y-6 max-w-5xl">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <StatCard 
            label="Vendidos" 
            value={totalSold} 
            icon={CheckCircle} 
            colorClass="bg-blue-500" 
            subtext={`${progress.toFixed(0)}% concluído`}
          />
          <StatCard 
            label="Restantes" 
            value={remaining} 
            icon={AlertTriangle} 
            colorClass="bg-orange-500"
            subtext="Disponível" 
          />
          <StatCard 
            label="Clientes" 
            value={sales.length} 
            icon={Users} 
            colorClass="bg-purple-500" 
          />
           <StatCard 
            label="Receita" 
            value={`R$ ${totalRevenue.toLocaleString('pt-BR')}`} 
            icon={Award} 
            colorClass="bg-emerald-500" 
            subtext={`R$ ${config.pricePerUnit}/un`}
          />
        </div>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 text-slate-700 w-full sm:w-auto">
             <div className="bg-slate-100 p-2 rounded-lg"><Phone size={20} className="text-slate-500" /></div>
             <div>
               <h2 className="font-bold text-lg leading-tight">Lista de Vendas</h2>
               <p className="text-xs text-slate-400">Gerencie seus pedidos</p>
             </div>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <button 
              onClick={handleGenerateAiPost}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-purple-100 hover:bg-purple-200 text-purple-700 px-4 py-3 rounded-lg font-medium transition"
            >
              <Wand2 size={18} /> <span className="text-sm">Criar Post IA</span>
            </button>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-bold shadow-lg shadow-green-600/20 transition active:scale-95"
            >
              + Nova Venda
            </button>
          </div>
        </div>

        {/* AI Message Area */}
        {isGeneratingAi && (
          <div className="bg-purple-50 p-6 rounded-xl border border-purple-100 text-center animate-pulse">
            <Wand2 className="w-8 h-8 text-purple-400 mx-auto mb-2 animate-spin-slow" />
            <p className="text-purple-700 font-medium">A IA está criando um texto vendedor para você...</p>
          </div>
        )}

        {aiMessage && !isGeneratingAi && (
          <div className="bg-gradient-to-br from-purple-50 to-white p-6 rounded-xl border border-purple-100 shadow-sm relative overflow-hidden group">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-purple-800 flex items-center gap-2">
                <Wand2 size={16} /> Sugestão de Texto para WhatsApp
              </h3>
              <button onClick={() => setAiMessage(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <div className="bg-white p-4 rounded-lg border border-purple-100 text-slate-700 text-sm italic mb-4 whitespace-pre-line shadow-inner">
              "{aiMessage}"
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => copyToClipboard(aiMessage)}
                className="flex-1 bg-white border border-purple-200 hover:bg-purple-50 text-purple-700 py-2 rounded-lg font-medium text-sm transition"
              >
                Copiar Texto
              </button>
              <button 
                onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(aiMessage)}`, '_blank')}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-medium text-sm transition flex items-center justify-center gap-2"
              >
                <Share2 size={16} /> Postar no Status
              </button>
            </div>
          </div>
        )}

        {/* Sales List */}
        <SalesList 
          sales={sales} 
          productName={config.productName}
          productCode={config.productCode}
          pricePerUnit={config.pricePerUnit}
          onDelete={handleDeleteSale}
          onToggleStatus={handleToggleStatus}
        />

        <div className="text-center pt-8 pb-4">
             <button 
                onClick={handleShareApp}
                className="text-slate-400 hover:text-green-600 text-xs flex items-center justify-center gap-1 mx-auto transition"
             >
                <ShareIcon size={12} /> Indique este sistema para um amigo
             </button>
        </div>

      </main>

      {/* --- MODALS --- */}

      {/* Add Sale Modal */}
      {isAddModalOpen && (
        <AddSaleForm 
          remainingStock={remaining}
          onAddSale={handleAddSale}
          onClose={() => setIsAddModalOpen(false)}
          productName={config.productName}
          productCode={config.productCode}
          pricePerUnit={config.pricePerUnit}
          productImage={config.productImage}
        />
      )}

      {/* Config Modal */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in-up">
            <div className="bg-slate-800 p-4 flex justify-between items-center text-white">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Settings size={20} /> Configurações
              </h2>
              <button onClick={() => setIsConfigModalOpen(false)} className="hover:bg-slate-700 p-1 rounded-full transition">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveConfig} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              
               {/* Image Upload */}
               <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Foto do Produto</label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden relative group">
                    {config.productImage ? (
                      <>
                        <img src={config.productImage} alt="Preview" className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={removeImage}
                          className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
                        >
                          <X size={20} />
                        </button>
                      </>
                    ) : (
                      <ImageIcon className="text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="cursor-pointer bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2 px-4 rounded-lg text-sm inline-flex items-center gap-2 transition w-full justify-center">
                      <UploadCloud size={16} /> Carregar Foto
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                    <p className="text-xs text-slate-400 mt-1">Recomendado: Imagem quadrada.</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Produto</label>
                <input 
                  type="text" 
                  className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
                  value={config.productName}
                  onChange={(e) => setConfig({...config, productName: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Código (Ref)</label>
                <input 
                  type="text" 
                  className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
                  value={config.productCode}
                  onChange={(e) => setConfig({...config, productCode: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Preço Unitário (R$)</label>
                <input 
                  type="number" 
                  step="0.01"
                  className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
                  value={config.pricePerUnit}
                  onChange={(e) => setConfig({...config, pricePerUnit: Number(e.target.value)})}
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-lg transition flex justify-center items-center gap-2 mt-4"
              >
                <Save size={18} /> Salvar Alterações
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Install Modal (PWA) - REVAMPED */}
      {isInstallModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full max-w-sm animate-fade-in-up">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-green-100 p-3 rounded-xl">
                  <Download className="text-green-600 w-8 h-8" />
                </div>
                <button onClick={() => setIsInstallModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                  <X size={24} />
                </button>
              </div>
              
              <h2 className="text-xl font-bold text-slate-800 mb-2">Instalar Aplicativo</h2>
              <p className="text-slate-600 mb-6 text-sm leading-relaxed">
                Instale o ZapVendas para ter acesso rápido, usar em tela cheia e offline. Não ocupa memória!
              </p>

              <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-100 mb-4">
                 <h3 className="font-semibold text-slate-700 text-sm">Como instalar:</h3>
                 
                 {/* Android Instructions */}
                 <div className="flex items-start gap-3">
                    <div className="text-slate-400 mt-0.5"><MoreVertical size={18} /></div>
                    <div>
                        <p className="text-xs font-bold text-slate-700">Android (Chrome)</p>
                        <p className="text-xs text-slate-500">Toque nos 3 pontos no topo e selecione <span className="font-bold">"Adicionar à Tela Inicial"</span> ou "Instalar App".</p>
                    </div>
                 </div>

                 <div className="h-px bg-slate-200"></div>

                 {/* iOS Instructions */}
                 <div className="flex items-start gap-3">
                    <div className="text-slate-400 mt-0.5"><ShareIcon size={18} /></div>
                    <div>
                        <p className="text-xs font-bold text-slate-700">iPhone (Safari)</p>
                        <p className="text-xs text-slate-500">Toque no botão Compartilhar (abaixo) e selecione <span className="font-bold">"Adicionar à Tela de Início"</span>.</p>
                    </div>
                 </div>
              </div>

              <button 
                onClick={() => setIsInstallModalOpen(false)}
                className="w-full bg-slate-900 text-white font-bold py-3 rounded-lg hover:bg-slate-800 transition"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
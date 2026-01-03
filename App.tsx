
import React, { useState, useEffect, useMemo } from 'react';
import { Sale, Category } from './types';
import { INITIAL_SALES, formatCurrency } from './constants';
import { getAIInsights } from './services/geminiService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, Legend 
} from 'recharts';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Table as TableIcon, 
  Sparkles, 
  TrendingUp, 
  ShoppingBag, 
  DollarSign,
  Trash2,
  Download,
  Search
} from 'lucide-react';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const App: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('smartsales_data');
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sales' | 'add' | 'ai'>('dashboard');
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Persist data
  useEffect(() => {
    localStorage.setItem('smartsales_data', JSON.stringify(sales));
  }, [sales]);

  const summary = useMemo(() => {
    const totalRevenue = sales.reduce((acc, curr) => acc + curr.total, 0);
    const totalUnits = sales.reduce((acc, curr) => acc + curr.quantity, 0);
    
    const catMap: Record<string, number> = {};
    sales.forEach(s => {
      catMap[s.category] = (catMap[s.category] || 0) + s.total;
    });

    const categoryDistribution = Object.keys(catMap).map(name => ({
      name, value: catMap[name]
    }));

    // Group by date for chart
    const dailyMap: Record<string, number> = {};
    sales.forEach(s => {
      const date = s.date.split('T')[0];
      dailyMap[date] = (dailyMap[date] || 0) + s.total;
    });

    const dailyChartData = Object.keys(dailyMap)
      .sort()
      .map(date => ({ date, amount: dailyMap[date] }));

    return {
      totalRevenue,
      totalUnits,
      averageOrderValue: sales.length > 0 ? totalRevenue / sales.length : 0,
      categoryDistribution,
      dailyChartData
    };
  }, [sales]);

  const handleAddSale = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const price = Number(formData.get('price'));
    const qty = Number(formData.get('quantity'));
    
    const newSale: Sale = {
      id: Math.random().toString(36).substr(2, 9),
      productName: formData.get('productName') as string,
      category: formData.get('category') as Category,
      price,
      quantity: qty,
      total: price * qty,
      date: new Date().toISOString(),
      notes: formData.get('notes') as string
    };

    setSales([newSale, ...sales]);
    e.currentTarget.reset();
    setActiveTab('sales');
  };

  const deleteSale = (id: string) => {
    if (confirm('Hapus transaksi ini?')) {
      setSales(sales.filter(s => s.id !== id));
    }
  };

  const generateAIReport = async () => {
    setIsAnalyzing(true);
    const result = await getAIInsights(sales);
    setAiAnalysis(result || "Gagal mendapatkan analisis.");
    setIsAnalyzing(false);
  };

  const filteredSales = sales.filter(s => 
    s.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportCSV = () => {
    const headers = ['ID', 'Product', 'Category', 'Quantity', 'Price', 'Total', 'Date'];
    const rows = sales.map(s => [s.id, s.productName, s.category, s.quantity, s.price, s.total, s.date]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers, ...rows].map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sales_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <nav className="w-full md:w-64 bg-indigo-700 text-white flex flex-col sticky top-0 md:h-screen">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg">
            <TrendingUp size={24} />
          </div>
          <h1 className="font-bold text-xl tracking-tight">SmartSales <span className="text-indigo-200">Pro</span></h1>
        </div>
        
        <div className="flex-1 px-4 py-2 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-white/10 shadow-inner' : 'hover:bg-white/5'}`}
          >
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('sales')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'sales' ? 'bg-white/10 shadow-inner' : 'hover:bg-white/5'}`}
          >
            <TableIcon size={20} /> Sales History
          </button>
          <button 
            onClick={() => setActiveTab('add')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'add' ? 'bg-white/10 shadow-inner' : 'hover:bg-white/5'}`}
          >
            <PlusCircle size={20} /> New Sale
          </button>
          <button 
            onClick={() => setActiveTab('ai')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'ai' ? 'bg-white/10 shadow-inner' : 'hover:bg-white/5'}`}
          >
            <Sparkles size={20} /> AI Insights
          </button>
        </div>

        <div className="p-4 border-t border-indigo-600">
          <p className="text-xs text-indigo-300 px-4">Logged in as Administrator</p>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 bg-slate-50 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 capitalize">{activeTab.replace('-', ' ')}</h2>
            <p className="text-slate-500">Welcome back! Here's what's happening with your sales.</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition shadow-sm"
            >
              <Download size={18} /> Export CSV
            </button>
            <button 
              onClick={() => setActiveTab('add')}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-md"
            >
              <PlusCircle size={18} /> New Transaction
            </button>
          </div>
        </div>

        {/* Dynamic Views */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><DollarSign size={24}/></div>
                  <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+12% vs last month</span>
                </div>
                <h3 className="text-slate-500 text-sm font-medium">Total Revenue</h3>
                <p className="text-2xl font-bold mt-1">{formatCurrency(summary.totalRevenue)}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><ShoppingBag size={24}/></div>
                  <span className="text-xs font-medium text-slate-500">Active products: 24</span>
                </div>
                <h3 className="text-slate-500 text-sm font-medium">Total Units Sold</h3>
                <p className="text-2xl font-bold mt-1">{summary.totalUnits.toLocaleString()} Units</p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><TrendingUp size={24}/></div>
                </div>
                <h3 className="text-slate-500 text-sm font-medium">Avg. Order Value</h3>
                <p className="text-2xl font-bold mt-1">{formatCurrency(summary.averageOrderValue)}</p>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold mb-6">Revenue Trend</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={summary.dailyChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                      <Tooltip 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Line type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold mb-6">Category Distribution</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={summary.categoryDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {summary.categoryDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sales' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
            <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search products or categories..." 
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <p className="text-sm text-slate-500 font-medium">Total: {filteredSales.length} Transactions</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Product Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Qty</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(sale.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800">{sale.productName}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium">{sale.category}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{sale.quantity}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{formatCurrency(sale.price)}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800">{formatCurrency(sale.total)}</td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => deleteSale(sale.id)}
                          className="p-2 text-slate-400 hover:text-red-600 transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredSales.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400 italic">No sales found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'add' && (
          <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl border border-slate-200 shadow-sm animate-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <PlusCircle className="text-indigo-600" /> Record New Transaction
            </h3>
            <form onSubmit={handleAddSale} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Product Name</label>
                  <input 
                    name="productName" 
                    required 
                    placeholder="e.g. Mechanical Keyboard" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Category</label>
                  <select 
                    name="category" 
                    required 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                  >
                    {Object.values(Category).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Price (IDR)</label>
                  <input 
                    name="price" 
                    type="number" 
                    required 
                    min="1" 
                    placeholder="0" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Quantity</label>
                  <input 
                    name="quantity" 
                    type="number" 
                    required 
                    min="1" 
                    placeholder="1" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Notes (Optional)</label>
                <textarea 
                  name="notes" 
                  rows={3} 
                  placeholder="Additional details..." 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                ></textarea>
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="submit" 
                  className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition shadow-md"
                >
                  Save Transaction
                </button>
                <button 
                  type="button" 
                  onClick={() => setActiveTab('sales')}
                  className="px-6 py-3 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-8 rounded-2xl text-white shadow-lg relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-white/20 p-2 rounded-lg"><Sparkles size={24}/></div>
                  <h3 className="text-2xl font-bold">Smart Business Insights</h3>
                </div>
                <p className="text-indigo-100 mb-6 max-w-xl">
                  Gunakan kecerdasan buatan Gemini untuk menganalisis data penjualan Anda. Temukan tren tersembunyi dan dapatkan rekomendasi strategis untuk mengembangkan bisnis Anda.
                </p>
                <button 
                  onClick={generateAIReport}
                  disabled={isAnalyzing}
                  className="bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition shadow-lg flex items-center gap-2 disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                      Sedang Menganalisis...
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} /> Buat Laporan Analisis
                    </>
                  )}
                </button>
              </div>
              {/* Decorative background element */}
              <div className="absolute -right-20 -top-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl"></div>
            </div>

            {aiAnalysis && (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm animate-in zoom-in-95 duration-300">
                <h4 className="text-lg font-bold mb-4 text-slate-800">Analisis Laporan Penjualan</h4>
                <div className="prose prose-slate max-w-none whitespace-pre-wrap leading-relaxed text-slate-700">
                  {aiAnalysis}
                </div>
              </div>
            )}
            
            {!aiAnalysis && !isAnalyzing && (
              <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400">
                <Sparkles size={48} className="mx-auto mb-4 opacity-20" />
                <p>Klik tombol di atas untuk mulai menganalisis performa bisnis Anda.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;

import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { searchProducts, getPriceHistory, getSellerInfo, compareProducts } from './services/api';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);
  const [sellerInfo, setSellerInfo] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [comparisonData, setComparisonData] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [stats, setStats] = useState({});

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const data = await searchProducts(searchQuery);
      setProducts(data.results || []);
      calculateStats(data.results || []);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      alert('Erro ao buscar produtos. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (productList) => {
    if (!productList.length) return;

    const prices = productList.map(p => p.price).filter(p => p > 0);
    const conditions = productList.reduce((acc, p) => {
      acc[p.condition] = (acc[p.condition] || 0) + 1;
      return acc;
    }, {});

    setStats({
      total: productList.length,
      avgPrice: prices.length ? (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2) : 0,
      minPrice: prices.length ? Math.min(...prices).toFixed(2) : 0,
      maxPrice: prices.length ? Math.max(...prices).toFixed(2) : 0,
      conditions: Object.entries(conditions).map(([name, value]) => ({ name, value }))
    });
  };

  const handleProductClick = async (product) => {
    setSelectedProduct(product);
    setLoading(true);
    try {
      const history = await getPriceHistory(product.id);
      const formattedHistory = history.history.map(h => ({
        date: new Date(h.timestamp).toLocaleDateString('pt-BR'),
        price: h.price,
        quantity: h.available_quantity
      })).reverse();
      setPriceHistory(formattedHistory);

      if (product.seller?.id) {
        const seller = await getSellerInfo(product.seller.id);
        setSellerInfo(seller.seller);
      }
    } catch (error) {
      console.error('Erro ao carregar detalhes:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCompareSelection = (product) => {
    if (selectedForCompare.find(p => p.id === product.id)) {
      setSelectedForCompare(selectedForCompare.filter(p => p.id !== product.id));
    } else if (selectedForCompare.length < 5) {
      setSelectedForCompare([...selectedForCompare, product]);
    } else {
      alert('Máximo de 5 produtos para comparação');
    }
  };

  const handleCompare = async () => {
    if (selectedForCompare.length < 2) {
      alert('Selecione pelo menos 2 produtos para comparar');
      return;
    }

    setLoading(true);
    try {
      const ids = selectedForCompare.map(p => p.id);
      const data = await compareProducts(ids);
      setComparisonData(data);
    } catch (error) {
      console.error('Erro ao comparar produtos:', error);
      alert('Erro ao comparar produtos');
    } finally {
      setLoading(false);
    }
  };

  const priceChartData = useMemo(() => {
    return products.slice(0, 10).map(p => ({
      name: p.title.substring(0, 20) + '...',
      price: p.price
    }));
  }, [products]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Mercado Livre Analyzer
                </h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                  Análise de produtos, preços e vendedores
                </p>
              </div>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                {darkMode ? '☀️ Claro' : '🌙 Escuro'}
              </button>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mt-6">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar produtos no Mercado Livre..."
                  className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Buscando...' : 'Buscar'}
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode(!compareMode)}
                  className={`px-6 py-3 font-semibold rounded-lg transition-colors ${
                    compareMode
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  {compareMode ? '✓ Comparar' : 'Modo Comparação'}
                </button>
              </div>
            </form>

            {compareMode && selectedForCompare.length > 0 && (
              <div className="mt-4 flex items-center gap-2">
                <span className="text-gray-700 dark:text-gray-300">
                  {selectedForCompare.length} produto(s) selecionado(s)
                </span>
                <button
                  onClick={handleCompare}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  Comparar Agora
                </button>
                <button
                  onClick={() => setSelectedForCompare([])}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                >
                  Limpar
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Statistics Cards */}
          {products.length > 0 && stats.total && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Total de Produtos</div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{stats.total}</div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Preço Médio</div>
                <div className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">
                  {formatCurrency(stats.avgPrice)}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Menor Preço</div>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-2">
                  {formatCurrency(stats.minPrice)}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Maior Preço</div>
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-2">
                  {formatCurrency(stats.maxPrice)}
                </div>
              </div>
            </div>
          )}

          {/* Charts */}
          {products.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Price Comparison Chart */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Comparação de Preços (Top 10)
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={priceChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" stroke="#6b7280" angle={-45} textAnchor="end" height={100} />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }}
                      formatter={(value) => formatCurrency(value)}
                    />
                    <Bar dataKey="price" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Condition Distribution */}
              {stats.conditions && stats.conditions.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Distribuição por Condição
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={stats.conditions}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {stats.conditions.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444'][index % 4]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* Price History Chart */}
          {selectedProduct && priceHistory.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Histórico de Preços - {selectedProduct.title}
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={priceHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                    formatter={(value) => formatCurrency(value)}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} name="Preço" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Comparison Results */}
          {comparisonData && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Resultado da Comparação
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <div className="text-sm text-gray-600 dark:text-gray-400">Produtos Comparados</div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {comparisonData.summary.total_compared}
                  </div>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                  <div className="text-sm text-gray-600 dark:text-gray-400">Menor Preço</div>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {formatCurrency(comparisonData.summary.lowest_price)}
                  </div>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                  <div className="text-sm text-gray-600 dark:text-gray-400">Maior Preço</div>
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {formatCurrency(comparisonData.summary.highest_price)}
                  </div>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
                  <div className="text-sm text-gray-600 dark:text-gray-400">Diferença</div>
                  <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    {formatCurrency(comparisonData.summary.price_difference)}
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300">Produto</th>
                      <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300">Preço</th>
                      <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300">Condição</th>
                      <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300">Vendidos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonData.products.map((product) => (
                      <tr key={product.id} className="border-b border-gray-100 dark:border-gray-700">
                        <td className="py-3 px-4">
                          <a
                            href={product.permalink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            {product.title.substring(0, 50)}...
                          </a>
                        </td>
                        <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(product.price)}
                        </td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{product.condition}</td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{product.sold_quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Products Grid */}
          {products.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Produtos Encontrados ({products.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className={`border rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer ${
                      compareMode && selectedForCompare.find(p => p.id === product.id)
                        ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                    onClick={() => compareMode ? toggleCompareSelection(product) : handleProductClick(product)}
                  >
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      className="w-full h-48 object-contain mb-4 rounded"
                    />
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                      {product.title}
                    </h4>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {formatCurrency(product.price)}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {product.condition === 'new' ? 'Novo' : 'Usado'}
                      </span>
                    </div>
                    {product.seller && (
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Vendedor: {product.seller.nickname}
                      </div>
                    )}
                    {product.shipping?.free_shipping && (
                      <div className="mt-2 inline-block bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-xs px-2 py-1 rounded">
                        Frete Grátis
                      </div>
                    )}
                    <a
                      href={product.permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 block text-center bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Ver no ML
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Seller Info */}
          {sellerInfo && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mt-8">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Informações do Vendedor
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Nome:</strong> {sellerInfo.nickname}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Reputação:</strong> {sellerInfo.seller_reputation?.level_id || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Vendas:</strong> {sellerInfo.seller_reputation?.transactions?.completed || 0}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Cadastro:</strong> {new Date(sellerInfo.registration_date).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && products.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Nenhum produto encontrado
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Faça uma busca para começar a analisar produtos do Mercado Livre
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;

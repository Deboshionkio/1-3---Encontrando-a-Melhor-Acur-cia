'use client';

import { useState, useEffect } from 'react';
import { Product } from '@/lib/mercado-libre';
import { PriceChart } from '@/components/PriceChart';

interface DashboardStats {
  totalProducts: number;
  averagePrice: number;
  minPrice: number;
  maxPrice: number;
  bestDeal: Product | null;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    averagePrice: 0,
    minPrice: 0,
    maxPrice: 0,
    bestDeal: null,
  });
  const [priceHistory, setPriceHistory] = useState<Array<{ date: string; price: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data for demonstration
    const mockProducts: Product[] = [
      {
        id: '1',
        title: 'Produto 1',
        price: 100,
        currency_id: 'BRL',
        thumbnail: '',
        condition: 'new',
        category_id: 'cat1',
        seller: { id: 1, nickname: 'Seller1', reputation: 'good' },
        shipping: { free_shipping: true },
        address: { state_name: 'SP', city_name: 'São Paulo' },
      },
      {
        id: '2',
        title: 'Produto 2',
        price: 120,
        currency_id: 'BRL',
        thumbnail: '',
        condition: 'new',
        category_id: 'cat1',
        seller: { id: 2, nickname: 'Seller2', reputation: 'excellent' },
        shipping: { free_shipping: false },
        address: { state_name: 'RJ', city_name: 'Rio de Janeiro' },
      },
    ];

    const prices = mockProducts.map(p => p.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const averagePrice = prices.reduce((a, b) => a + b, 0) / prices.length;
    const bestDeal = mockProducts.find(p => p.price === minPrice) || null;

    setStats({
      totalProducts: mockProducts.length,
      averagePrice,
      minPrice,
      maxPrice,
      bestDeal,
    });

    setPriceHistory([
      { date: '2024-01-01', price: 95 },
      { date: '2024-02-01', price: 98 },
      { date: '2024-03-01', price: 105 },
      { date: '2024-04-01', price: 102 },
      { date: '2024-05-01', price: 99 },
    ]);

    setLoading(false);
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Dashboard de Análise
          </h1>
          <p className="text-lg text-gray-600">
            Estatísticas e insights dos produtos analisados
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Total de Produtos</h3>
            <p className="text-3xl font-bold text-blue-600">{stats.totalProducts}</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Preço Médio</h3>
            <p className="text-3xl font-bold text-green-600">{formatPrice(stats.averagePrice)}</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Menor Preço</h3>
            <p className="text-3xl font-bold text-green-600">{formatPrice(stats.minPrice)}</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Maior Preço</h3>
            <p className="text-3xl font-bold text-red-600">{formatPrice(stats.maxPrice)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Tendência de Preços</h3>
            <PriceChart data={priceHistory} />
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Melhor Oferta</h3>
            {stats.bestDeal ? (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">{stats.bestDeal.title}</h4>
                <p className="text-2xl font-bold text-green-600 mb-2">
                  {formatPrice(stats.bestDeal.price)}
                </p>
                <p className="text-sm text-gray-600">
                  Vendedor: {stats.bestDeal.seller.nickname}
                </p>
                <p className="text-sm text-gray-600">
                  Local: {stats.bestDeal.address.city_name}, {stats.bestDeal.address.state_name}
                </p>
                {stats.bestDeal.shipping.free_shipping && (
                  <p className="text-sm text-green-600 font-medium mt-2">Frete Grátis</p>
                )}
              </div>
            ) : (
              <p className="text-gray-600">Nenhuma oferta encontrada</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
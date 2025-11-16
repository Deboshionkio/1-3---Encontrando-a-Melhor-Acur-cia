'use client';

import { useState } from 'react';
import { Product } from '@/lib/mercado-libre';
import { PriceChart } from './PriceChart';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [priceHistory, setPriceHistory] = useState<Array<{ date: string; price: number }>>([]);
  const [loading, setLoading] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const handleViewDetails = async () => {
    if (!showDetails) {
      setLoading(true);
      try {
        // Mock price history data since Mercado Libre doesn't provide historical prices
        setPriceHistory([
          { date: '2024-01-01', price: product.price * 0.9 },
          { date: '2024-02-01', price: product.price * 0.95 },
          { date: '2024-03-01', price: product.price * 1.1 },
          { date: '2024-04-01', price: product.price * 1.05 },
          { date: '2024-05-01', price: product.price * 0.98 },
        ]);
      } catch (error) {
        console.error('Error fetching price history:', error);
      } finally {
        setLoading(false);
      }
    }
    setShowDetails(!showDetails);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-w-1 aspect-h-1">
        <img
          src={product.thumbnail}
          alt={product.title}
          className="w-full h-48 object-cover"
        />
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {product.title}
        </h3>

        <div className="flex items-center justify-between mb-2">
          <span className="text-2xl font-bold text-green-600">
            {formatPrice(product.price)}
          </span>
          {product.shipping.free_shipping && (
            <span className="text-sm text-green-600 font-medium">
              Frete Grátis
            </span>
          )}
        </div>

        <div className="text-sm text-gray-600 mb-2">
          <span className="font-medium">Vendedor:</span> {product.seller.nickname}
        </div>

        <div className="text-sm text-gray-600 mb-4">
          <span className="font-medium">Local:</span> {product.address.city_name}, {product.address.state_name}
        </div>

        <button
          onClick={handleViewDetails}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
        >
          {showDetails ? 'Ocultar Detalhes' : 'Ver Detalhes'}
        </button>

        {showDetails && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-2">Histórico de Preços</h4>
            {loading ? (
              <div className="h-32 bg-gray-100 rounded animate-pulse"></div>
            ) : (
              <PriceChart data={priceHistory} />
            )}

            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Condição:</span>
                <p className="text-gray-600">{product.condition === 'new' ? 'Novo' : 'Usado'}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Categoria:</span>
                <p className="text-gray-600">{product.category_id}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
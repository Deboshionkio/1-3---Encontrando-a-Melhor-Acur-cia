import axios from 'axios';

const BASE_URL = 'https://api.mercadolibre.com';

export interface Product {
  id: string;
  title: string;
  price: number;
  currency_id: string;
  thumbnail: string;
  condition: string;
  category_id: string;
  seller: {
    id: number;
    nickname: string;
    reputation: string;
  };
  shipping: {
    free_shipping: boolean;
  };
  address: {
    state_name: string;
    city_name: string;
  };
}

export interface Category {
  id: string;
  name: string;
}

export interface Seller {
  id: number;
  nickname: string;
  reputation: {
    level_id: string;
    power_seller_status: string;
    transactions: {
      total: number;
      completed: number;
    };
  };
}

export class MercadoLibreAPI {
  private appId: string;

  constructor() {
    this.appId = process.env.MERCADO_LIBRE_APP_ID || '';
  }

  async searchProducts(query: string, limit: number = 50): Promise<Product[]> {
    try {
      const response = await axios.get(`${BASE_URL}/sites/MLB/search`, {
        params: {
          q: query,
          limit,
        },
      });
      return response.data.results;
    } catch (error) {
      console.error('Error searching products:', error);
      throw new Error('Failed to search products');
    }
  }

  async getProductDetails(productId: string): Promise<Product> {
    try {
      const response = await axios.get(`${BASE_URL}/items/${productId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting product details:', error);
      throw new Error('Failed to get product details');
    }
  }

  async getCategory(categoryId: string): Promise<Category> {
    try {
      const response = await axios.get(`${BASE_URL}/categories/${categoryId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting category:', error);
      throw new Error('Failed to get category');
    }
  }

  async getSellerDetails(sellerId: number): Promise<Seller> {
    try {
      const response = await axios.get(`${BASE_URL}/users/${sellerId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting seller details:', error);
      throw new Error('Failed to get seller details');
    }
  }

  async getPriceHistory(productId: string): Promise<any[]> {
    // Note: Mercado Libre doesn't provide direct price history API
    // This would require scraping or using third-party services
    // For now, we'll return mock data
    return [
      { date: '2024-01-01', price: 100 },
      { date: '2024-02-01', price: 95 },
      { date: '2024-03-01', price: 110 },
      { date: '2024-04-01', price: 105 },
      { date: '2024-05-01', price: 98 },
    ];
  }
}
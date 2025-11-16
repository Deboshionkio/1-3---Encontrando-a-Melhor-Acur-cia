import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const searchProducts = async (query, category = null, limit = 50, offset = 0) => {
  try {
    const params = { q: query, limit, offset };
    if (category) params.category = category;
    const response = await api.get('/api/search', { params });
    return response.data;
  } catch (error) {
    console.error('Error searching products:', error);
    throw error;
  }
};

export const getProductDetails = async (productId) => {
  try {
    const response = await api.get(`/api/product/${productId}`);
    return response.data;
  } catch (error) {
    console.error('Error getting product details:', error);
    throw error;
  }
};

export const getPriceHistory = async (productId, days = 30) => {
  try {
    const response = await api.get(`/api/price-history/${productId}`, {
      params: { days }
    });
    return response.data;
  } catch (error) {
    console.error('Error getting price history:', error);
    throw error;
  }
};

export const getSellerInfo = async (sellerId) => {
  try {
    const response = await api.get(`/api/seller/${sellerId}`);
    return response.data;
  } catch (error) {
    console.error('Error getting seller info:', error);
    throw error;
  }
};

export const compareProducts = async (productIds) => {
  try {
    const response = await api.post('/api/compare', { product_ids: productIds });
    return response.data;
  } catch (error) {
    console.error('Error comparing products:', error);
    throw error;
  }
};

export const getCategories = async () => {
  try {
    const response = await api.get('/api/categories');
    return response.data;
  } catch (error) {
    console.error('Error getting categories:', error);
    throw error;
  }
};

export default api;

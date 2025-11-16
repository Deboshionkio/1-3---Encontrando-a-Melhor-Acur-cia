import axios from 'axios';
import * as cheerio from 'cheerio';

class ScraperService {
  constructor() {
    this.baseURL = 'https://api.mercadolibre.com';
    this.headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    };
  }

  async getProductById(productId) {
    try {
      const response = await axios.get(`${this.baseURL}/items/${productId}`, {
        headers: this.headers
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar produto:', error.message);
      throw new Error('Não foi possível buscar informações do produto');
    }
  }

  async getProductDescription(productId) {
    try {
      const response = await axios.get(`${this.baseURL}/items/${productId}/description`, {
        headers: this.headers
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar descrição:', error.message);
      return null;
    }
  }

  async getSellerInfo(sellerId) {
    try {
      const response = await axios.get(`${this.baseURL}/users/${sellerId}`, {
        headers: this.headers
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar vendedor:', error.message);
      throw new Error('Não foi possível buscar informações do vendedor');
    }
  }

  async getSellerReputation(sellerId) {
    try {
      const response = await axios.get(`${this.baseURL}/users/${sellerId}`, {
        headers: this.headers
      });
      
      const seller = response.data;
      const reputation = seller.seller_reputation || {};
      
      return {
        level_id: reputation.level_id || 'unknown',
        power_seller_status: reputation.power_seller_status || null,
        transactions: reputation.transactions || {},
        metrics: reputation.metrics || {}
      };
    } catch (error) {
      console.error('Erro ao buscar reputação:', error.message);
      return null;
    }
  }

  extractProductIdFromUrl(url) {
    const patterns = [
      /MLB-?(\d+)/i,
      /\/p\/MLB(\d+)/i,
      /items\/MLB(\d+)/i
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return `MLB${match[1]}`;
      }
    }

    return null;
  }

  async analyzeProduct(productId) {
    try {
      const product = await this.getProductById(productId);
      const sellerInfo = await this.getSellerInfo(product.seller_id);
      const reputation = await this.getSellerReputation(product.seller_id);

      const soldQuantity = product.sold_quantity || 0;
      const availableQuantity = product.available_quantity || 0;
      
      // Estimativa de vendas mensais baseada em dados disponíveis
      const monthlySalesEstimate = this.estimateMonthlySales(soldQuantity, product);

      // Análise de confiabilidade
      const trustScore = this.calculateTrustScore(product, sellerInfo, reputation);

      return {
        product: {
          id: product.id,
          title: product.title,
          price: product.price,
          currency_id: product.currency_id,
          thumbnail: product.thumbnail,
          permalink: product.permalink,
          condition: product.condition,
          sold_quantity: soldQuantity,
          available_quantity: availableQuantity
        },
        seller: {
          id: sellerInfo.id,
          nickname: sellerInfo.nickname,
          reputation_level: reputation?.level_id,
          reputation_score: reputation?.metrics?.sales?.completed || 0,
          total_sales: reputation?.transactions?.total || 0,
          positive_ratings: reputation?.transactions?.ratings?.positive || 0,
          negative_ratings: reputation?.transactions?.ratings?.negative || 0,
          neutral_ratings: reputation?.transactions?.ratings?.neutral || 0
        },
        analytics: {
          monthly_sales_estimate: monthlySalesEstimate,
          trust_score: trustScore,
          views: 0 // API pública não fornece views
        }
      };
    } catch (error) {
      console.error('Erro ao analisar produto:', error.message);
      throw error;
    }
  }

  estimateMonthlySales(soldQuantity, product) {
    // Estimativa simples baseada em quantidade vendida
    // Em produção, seria necessário histórico temporal
    if (soldQuantity === 0) return 0;
    
    // Assumindo que o produto está ativo há pelo menos 3 meses
    const estimatedMonths = 3;
    return Math.round(soldQuantity / estimatedMonths);
  }

  calculateTrustScore(product, seller, reputation) {
    let score = 50; // Score base

    // Pontuação baseada em vendas
    const soldQuantity = product.sold_quantity || 0;
    if (soldQuantity > 1000) score += 20;
    else if (soldQuantity > 500) score += 15;
    else if (soldQuantity > 100) score += 10;
    else if (soldQuantity > 10) score += 5;

    // Pontuação baseada em reputação do vendedor
    if (reputation) {
      const levelScores = {
        '5_green': 20,
        '4_light_green': 15,
        '3_yellow': 10,
        '2_orange': 5,
        '1_red': -10
      };
      score += levelScores[reputation.level_id] || 0;

      // Avaliações positivas
      const positiveRatio = reputation.transactions?.ratings?.positive || 0;
      if (positiveRatio > 0.95) score += 10;
      else if (positiveRatio > 0.90) score += 5;
      else if (positiveRatio < 0.80) score -= 10;
    }

    // Normalizar para 0-100
    return Math.max(0, Math.min(100, score));
  }
}

export default new ScraperService();

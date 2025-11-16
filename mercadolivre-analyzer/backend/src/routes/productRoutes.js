import express from 'express';
import scraperService from '../services/scraperService.js';
import Product from '../models/Product.js';
import Seller from '../models/Seller.js';

const router = express.Router();

// Analisar produto por ID
router.get('/analyze/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    
    console.log(`Analisando produto: ${productId}`);
    
    // Buscar análise do scraper
    const analysis = await scraperService.analyzeProduct(productId);
    
    // Salvar produto no banco
    await Product.create(analysis.product);
    
    // Salvar histórico de preço
    await Product.addPriceHistory(productId, analysis.product.price);
    
    // Salvar vendedor
    await Seller.create(analysis.seller);
    
    // Salvar analytics
    await Product.saveAnalytics({
      product_id: productId,
      sold_quantity: analysis.product.sold_quantity,
      available_quantity: analysis.product.available_quantity,
      views: analysis.analytics.views,
      monthly_sales_estimate: analysis.analytics.monthly_sales_estimate,
      trust_score: analysis.analytics.trust_score
    });
    
    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Erro ao analisar produto:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Extrair ID do produto de uma URL
router.post('/extract-id', async (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'URL não fornecida'
      });
    }
    
    const productId = scraperService.extractProductIdFromUrl(url);
    
    if (!productId) {
      return res.status(400).json({
        success: false,
        error: 'Não foi possível extrair ID do produto da URL'
      });
    }
    
    res.json({
      success: true,
      productId
    });
  } catch (error) {
    console.error('Erro ao extrair ID:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Obter histórico de preços
router.get('/price-history/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const limit = parseInt(req.query.limit) || 30;
    
    const history = await Product.getPriceHistory(productId, limit);
    
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Erro ao buscar histórico:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Obter informações do vendedor
router.get('/seller/:sellerId', async (req, res) => {
  try {
    const { sellerId } = req.params;
    
    const seller = await Seller.findById(sellerId);
    
    if (!seller) {
      return res.status(404).json({
        success: false,
        error: 'Vendedor não encontrado'
      });
    }
    
    const trustScore = Seller.calculateTrustScore(seller);
    
    res.json({
      success: true,
      data: {
        ...seller,
        trust_score: trustScore
      }
    });
  } catch (error) {
    console.error('Erro ao buscar vendedor:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;

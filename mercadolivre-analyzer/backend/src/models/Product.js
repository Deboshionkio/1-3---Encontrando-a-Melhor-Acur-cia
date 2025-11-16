import db from '../database/db.js';

class Product {
  static create(productData) {
    return new Promise((resolve, reject) => {
      const { id, title, price, currency, thumbnail, permalink, seller_id } = productData;
      
      db.run(
        `INSERT OR REPLACE INTO products (id, title, price, currency, thumbnail, permalink, seller_id, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [id, title, price, currency, thumbnail, permalink, seller_id],
        function(err) {
          if (err) reject(err);
          else resolve({ id, ...productData });
        }
      );
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static addPriceHistory(productId, price) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO price_history (product_id, price) VALUES (?, ?)',
        [productId, price],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, productId, price });
        }
      );
    });
  }

  static getPriceHistory(productId, limit = 30) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT price, recorded_at FROM price_history 
         WHERE product_id = ? 
         ORDER BY recorded_at DESC 
         LIMIT ?`,
        [productId, limit],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }

  static saveAnalytics(analyticsData) {
    return new Promise((resolve, reject) => {
      const { product_id, sold_quantity, available_quantity, views, monthly_sales_estimate, trust_score } = analyticsData;
      
      db.run(
        `INSERT INTO product_analytics 
         (product_id, sold_quantity, available_quantity, views, monthly_sales_estimate, trust_score)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [product_id, sold_quantity, available_quantity, views, monthly_sales_estimate, trust_score],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, ...analyticsData });
        }
      );
    });
  }

  static getLatestAnalytics(productId) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM product_analytics 
         WHERE product_id = ? 
         ORDER BY analyzed_at DESC 
         LIMIT 1`,
        [productId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }
}

export default Product;

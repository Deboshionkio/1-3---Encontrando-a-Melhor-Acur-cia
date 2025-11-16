import db from '../database/db.js';

class Seller {
  static create(sellerData) {
    return new Promise((resolve, reject) => {
      const { 
        id, 
        nickname, 
        reputation_level, 
        reputation_score, 
        total_sales,
        positive_ratings,
        negative_ratings,
        neutral_ratings
      } = sellerData;
      
      db.run(
        `INSERT OR REPLACE INTO sellers 
         (id, nickname, reputation_level, reputation_score, total_sales, 
          positive_ratings, negative_ratings, neutral_ratings, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [id, nickname, reputation_level, reputation_score, total_sales, 
         positive_ratings, negative_ratings, neutral_ratings],
        function(err) {
          if (err) reject(err);
          else resolve({ id, ...sellerData });
        }
      );
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM sellers WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static calculateTrustScore(sellerData) {
    const {
      reputation_score = 0,
      total_sales = 0,
      positive_ratings = 0,
      negative_ratings = 0,
      reputation_level = ''
    } = sellerData;

    let score = 0;

    // Pontuação baseada no nível de reputação
    const levelScores = {
      '5_green': 100,
      '4_light_green': 85,
      '3_yellow': 70,
      '2_orange': 50,
      '1_red': 30
    };
    score += (levelScores[reputation_level] || 50) * 0.3;

    // Pontuação baseada em avaliações positivas
    if (positive_ratings > 0) {
      score += positive_ratings * 0.4;
    }

    // Penalização por avaliações negativas
    if (negative_ratings > 0) {
      score -= negative_ratings * 0.2;
    }

    // Pontuação baseada em vendas totais
    const salesScore = Math.min((total_sales / 1000) * 20, 20);
    score += salesScore * 0.3;

    // Normalizar para 0-100
    return Math.max(0, Math.min(100, score));
  }
}

export default Seller;

import aiosqlite
import json
from datetime import datetime
from typing import List, Dict, Optional

class Database:
    """Gerenciador de banco de dados SQLite para cache e histórico"""
    
    def __init__(self, db_path: str = "mercadolivre.db"):
        self.db_path = db_path
    
    async def init_db(self):
        """Inicializa o banco de dados com as tabelas necessárias"""
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute("""
                CREATE TABLE IF NOT EXISTS products (
                    id TEXT PRIMARY KEY,
                    title TEXT,
                    category_id TEXT,
                    price REAL,
                    currency_id TEXT,
                    seller_id TEXT,
                    condition TEXT,
                    thumbnail TEXT,
                    permalink TEXT,
                    data TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            await db.execute("""
                CREATE TABLE IF NOT EXISTS price_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    product_id TEXT,
                    price REAL,
                    currency_id TEXT,
                    available_quantity INTEGER,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (product_id) REFERENCES products(id)
                )
            """)
            
            await db.execute("""
                CREATE TABLE IF NOT EXISTS sellers (
                    id TEXT PRIMARY KEY,
                    nickname TEXT,
                    reputation_level TEXT,
                    reputation_data TEXT,
                    data TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            await db.execute("""
                CREATE INDEX IF NOT EXISTS idx_product_id ON price_history(product_id)
            """)
            
            await db.execute("""
                CREATE INDEX IF NOT EXISTS idx_seller_id ON products(seller_id)
            """)
            
            await db.commit()
    
    async def save_product(self, product: Dict):
        """Salva ou atualiza um produto no banco"""
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute("""
                INSERT OR REPLACE INTO products 
                (id, title, category_id, price, currency_id, seller_id, condition, thumbnail, permalink, data, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                product.get('id'),
                product.get('title'),
                product.get('category_id'),
                product.get('price'),
                product.get('currency_id'),
                product.get('seller', {}).get('id'),
                product.get('condition'),
                product.get('thumbnail'),
                product.get('permalink'),
                json.dumps(product),
                datetime.now()
            ))
            await db.commit()
    
    async def save_price_history(self, product_id: str, price: float, 
                                 currency_id: str, available_quantity: int):
        """Registra o histórico de preços"""
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute("""
                INSERT INTO price_history (product_id, price, currency_id, available_quantity)
                VALUES (?, ?, ?, ?)
            """, (product_id, price, currency_id, available_quantity))
            await db.commit()
    
    async def get_price_history(self, product_id: str, days: int = 30) -> List[Dict]:
        """Obtém histórico de preços de um produto"""
        async with aiosqlite.connect(self.db_path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute("""
                SELECT price, currency_id, available_quantity, timestamp
                FROM price_history
                WHERE product_id = ?
                AND timestamp >= datetime('now', '-' || ? || ' days')
                ORDER BY timestamp DESC
            """, (product_id, days)) as cursor:
                rows = await cursor.fetchall()
                return [dict(row) for row in rows]
    
    async def save_seller(self, seller: Dict):
        """Salva ou atualiza informações do vendedor"""
        async with aiosqlite.connect(self.db_path) as db:
            reputation = seller.get('seller_reputation', {})
            await db.execute("""
                INSERT OR REPLACE INTO sellers 
                (id, nickname, reputation_level, reputation_data, data, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                seller.get('id'),
                seller.get('nickname'),
                reputation.get('level_id'),
                json.dumps(reputation),
                json.dumps(seller),
                datetime.now()
            ))
            await db.commit()
    
    async def get_seller(self, seller_id: str) -> Optional[Dict]:
        """Obtém informações do vendedor do cache"""
        async with aiosqlite.connect(self.db_path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute("""
                SELECT * FROM sellers WHERE id = ?
            """, (seller_id,)) as cursor:
                row = await cursor.fetchone()
                if row:
                    return json.loads(row['data'])
                return None
    
    async def get_product(self, product_id: str) -> Optional[Dict]:
        """Obtém produto do cache"""
        async with aiosqlite.connect(self.db_path) as db:
            db.row_factory = aiosqlite.Row
            async with db.execute("""
                SELECT * FROM products WHERE id = ?
            """, (product_id,)) as cursor:
                row = await cursor.fetchone()
                if row:
                    return json.loads(row['data'])
                return None

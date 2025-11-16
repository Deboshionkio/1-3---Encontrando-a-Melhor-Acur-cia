from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, List
from pydantic import BaseModel
import asyncio
from datetime import datetime

from ml_api import MercadoLivreAPI
from database import Database

app = FastAPI(
    title="Mercado Livre Analyzer API",
    description="API para análise de produtos, preços e vendedores do Mercado Livre",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ml_api = MercadoLivreAPI()
db = Database()

@app.on_event("startup")
async def startup_event():
    """Inicializa o banco de dados ao iniciar a aplicação"""
    await db.init_db()

class SearchRequest(BaseModel):
    query: str
    category: Optional[str] = None
    limit: int = 50
    offset: int = 0

class CompareRequest(BaseModel):
    product_ids: List[str]

@app.get("/")
async def root():
    """Endpoint raiz com informações da API"""
    return {
        "name": "Mercado Livre Analyzer API",
        "version": "1.0.0",
        "endpoints": {
            "search": "/api/search",
            "product": "/api/product/{id}",
            "price_history": "/api/price-history/{id}",
            "seller": "/api/seller/{id}",
            "compare": "/api/compare",
            "categories": "/api/categories"
        }
    }

@app.get("/api/search")
async def search_products(
    q: str = Query(..., description="Termo de busca"),
    category: Optional[str] = Query(None, description="ID da categoria"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    """Busca produtos no Mercado Livre"""
    try:
        results = ml_api.search_products(q, category, limit, offset)
        
        if "error" in results:
            raise HTTPException(status_code=500, detail=results["error"])
        
        products = results.get('results', [])
        for product in products:
            await db.save_product(product)
            if product.get('price'):
                await db.save_price_history(
                    product['id'],
                    product['price'],
                    product.get('currency_id', 'BRL'),
                    product.get('available_quantity', 0)
                )
        
        processed_results = []
        for product in products:
            processed_results.append({
                'id': product.get('id'),
                'title': product.get('title'),
                'price': product.get('price'),
                'currency_id': product.get('currency_id'),
                'available_quantity': product.get('available_quantity'),
                'condition': product.get('condition'),
                'thumbnail': product.get('thumbnail'),
                'permalink': product.get('permalink'),
                'seller': {
                    'id': product.get('seller', {}).get('id'),
                    'nickname': product.get('seller', {}).get('nickname'),
                },
                'shipping': product.get('shipping', {}),
                'installments': product.get('installments'),
                'category_id': product.get('category_id')
            })
        
        return {
            'total': results.get('paging', {}).get('total', 0),
            'limit': limit,
            'offset': offset,
            'results': processed_results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/product/{product_id}")
async def get_product(product_id: str):
    """Obtém detalhes completos de um produto"""
    try:
        cached = await db.get_product(product_id)
        
        product = ml_api.get_product_details(product_id)
        
        if "error" in product:
            if cached:
                return cached
            raise HTTPException(status_code=404, detail="Produto não encontrado")
        
        await db.save_product(product)
        
        if product.get('price'):
            await db.save_price_history(
                product['id'],
                product['price'],
                product.get('currency_id', 'BRL'),
                product.get('available_quantity', 0)
            )
        
        description = ml_api.get_product_description(product_id)
        reviews = ml_api.get_product_reviews(product_id)
        
        return {
            'product': product,
            'description': description.get('plain_text', ''),
            'reviews': reviews.get('reviews', []),
            'rating_average': reviews.get('rating_average', 0),
            'reviews_total': reviews.get('paging', {}).get('total', 0)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/price-history/{product_id}")
async def get_price_history(
    product_id: str,
    days: int = Query(30, ge=1, le=365)
):
    """Obtém histórico de preços de um produto"""
    try:
        history = await db.get_price_history(product_id, days)
        
        if not history:
            product = ml_api.get_product_details(product_id)
            if "error" not in product and product.get('price'):
                await db.save_product(product)
                await db.save_price_history(
                    product['id'],
                    product['price'],
                    product.get('currency_id', 'BRL'),
                    product.get('available_quantity', 0)
                )
                history = await db.get_price_history(product_id, days)
        
        if not history:
            return {
                'product_id': product_id,
                'history': [],
                'statistics': {}
            }
        
        prices = [h['price'] for h in history]
        return {
            'product_id': product_id,
            'history': history,
            'statistics': {
                'current_price': prices[0] if prices else 0,
                'min_price': min(prices) if prices else 0,
                'max_price': max(prices) if prices else 0,
                'avg_price': sum(prices) / len(prices) if prices else 0,
                'price_variation': ((prices[0] - prices[-1]) / prices[-1] * 100) if len(prices) > 1 and prices[-1] > 0 else 0
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/seller/{seller_id}")
async def get_seller(seller_id: str):
    """Obtém informações detalhadas de um vendedor"""
    try:
        cached = await db.get_seller(seller_id)
        
        seller = ml_api.get_seller_info(seller_id)
        
        if "error" in seller:
            if cached:
                return cached
            raise HTTPException(status_code=404, detail="Vendedor não encontrado")
        
        await db.save_seller(seller)
        
        products = ml_api.search_by_seller(seller_id, limit=20)
        
        return {
            'seller': seller,
            'products_sample': products.get('results', [])[:10],
            'total_products': products.get('paging', {}).get('total', 0)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/compare")
async def compare_products(request: CompareRequest):
    """Compara múltiplos produtos"""
    try:
        if len(request.product_ids) < 2:
            raise HTTPException(status_code=400, detail="É necessário pelo menos 2 produtos para comparar")
        
        if len(request.product_ids) > 10:
            raise HTTPException(status_code=400, detail="Máximo de 10 produtos para comparação")
        
        products = []
        for product_id in request.product_ids:
            product = ml_api.get_product_details(product_id)
            if "error" not in product:
                await db.save_product(product)
                products.append(product)
        
        if not products:
            raise HTTPException(status_code=404, detail="Nenhum produto encontrado")
        
        comparison = []
        for product in products:
            comparison.append({
                'id': product.get('id'),
                'title': product.get('title'),
                'price': product.get('price'),
                'currency_id': product.get('currency_id'),
                'condition': product.get('condition'),
                'available_quantity': product.get('available_quantity'),
                'sold_quantity': product.get('sold_quantity', 0),
                'thumbnail': product.get('thumbnail'),
                'permalink': product.get('permalink'),
                'seller': {
                    'id': product.get('seller_id'),
                    'nickname': product.get('nickname') if 'nickname' in product else None
                },
                'shipping': product.get('shipping', {}),
                'warranty': product.get('warranty'),
                'attributes': product.get('attributes', [])
            })
        
        prices = [p['price'] for p in comparison if p.get('price')]
        
        return {
            'products': comparison,
            'summary': {
                'total_compared': len(comparison),
                'lowest_price': min(prices) if prices else 0,
                'highest_price': max(prices) if prices else 0,
                'average_price': sum(prices) / len(prices) if prices else 0,
                'price_difference': max(prices) - min(prices) if prices else 0
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/categories")
async def get_categories():
    """Lista todas as categorias disponíveis"""
    try:
        categories = ml_api.get_categories()
        return {'categories': categories}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/category/{category_id}")
async def get_category(category_id: str):
    """Obtém detalhes de uma categoria"""
    try:
        category = ml_api.get_category_details(category_id)
        if "error" in category:
            raise HTTPException(status_code=404, detail="Categoria não encontrada")
        return category
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

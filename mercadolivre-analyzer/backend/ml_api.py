import requests
from typing import Optional, Dict, List
import time

class MercadoLivreAPI:
    """Cliente para interagir com a API do Mercado Livre"""
    
    BASE_URL = "https://api.mercadolibre.com"
    
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
    
    def search_products(self, query: str, category: Optional[str] = None, 
                       limit: int = 50, offset: int = 0) -> Dict:
        """Busca produtos por termo de pesquisa"""
        try:
            params = {
                'q': query,
                'limit': limit,
                'offset': offset
            }
            
            if category:
                params['category'] = category
            
            response = self.session.get(
                f"{self.BASE_URL}/sites/MLB/search",
                params=params,
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            return {"error": str(e), "results": []}
    
    def get_product_details(self, product_id: str) -> Dict:
        """Obtém detalhes completos de um produto"""
        try:
            response = self.session.get(
                f"{self.BASE_URL}/items/{product_id}",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            return {"error": str(e)}
    
    def get_product_description(self, product_id: str) -> Dict:
        """Obtém a descrição do produto"""
        try:
            response = self.session.get(
                f"{self.BASE_URL}/items/{product_id}/description",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            return {"error": str(e), "plain_text": ""}
    
    def get_seller_info(self, seller_id: str) -> Dict:
        """Obtém informações do vendedor"""
        try:
            response = self.session.get(
                f"{self.BASE_URL}/users/{seller_id}",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            return {"error": str(e)}
    
    def get_categories(self, site_id: str = "MLB") -> List[Dict]:
        """Lista todas as categorias disponíveis"""
        try:
            response = self.session.get(
                f"{self.BASE_URL}/sites/{site_id}/categories",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            return []
    
    def get_category_details(self, category_id: str) -> Dict:
        """Obtém detalhes de uma categoria específica"""
        try:
            response = self.session.get(
                f"{self.BASE_URL}/categories/{category_id}",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            return {"error": str(e)}
    
    def get_product_reviews(self, product_id: str) -> Dict:
        """Obtém avaliações do produto"""
        try:
            response = self.session.get(
                f"{self.BASE_URL}/reviews/item/{product_id}",
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            return {"error": str(e), "reviews": []}
    
    def search_by_seller(self, seller_id: str, limit: int = 50) -> Dict:
        """Busca produtos de um vendedor específico"""
        try:
            response = self.session.get(
                f"{self.BASE_URL}/sites/MLB/search",
                params={'seller_id': seller_id, 'limit': limit},
                timeout=10
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            return {"error": str(e), "results": []}

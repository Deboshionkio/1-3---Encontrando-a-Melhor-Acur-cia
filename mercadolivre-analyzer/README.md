# Mercado Livre Analyzer

Aplicativo completo para análise de produtos, preços e vendedores do Mercado Livre.

## 🚀 Funcionalidades

- **Busca de Produtos**: Pesquise produtos no Mercado Livre por termo ou categoria
- **Análise de Preços**: Visualize estatísticas de preços (média, mínimo, máximo)
- **Histórico de Preços**: Acompanhe a variação de preços ao longo do tempo
- **Comparação de Produtos**: Compare até 5 produtos simultaneamente
- **Informações de Vendedores**: Veja reputação e histórico de vendedores
- **Gráficos Interativos**: Visualizações com gráficos de barras, linhas e pizza
- **Modo Escuro**: Interface adaptável para melhor experiência visual

## 📋 Pré-requisitos

- Python 3.9+
- Node.js 22+
- pip (gerenciador de pacotes Python)
- npm (gerenciador de pacotes Node.js)

## 🔧 Instalação

### Backend (FastAPI)

```bash
cd mercadolivre-analyzer/backend
pip install -r requirements.txt
```

### Frontend (React)

```bash
cd mercadolivre-analyzer/frontend
npm install
```

## 🏃 Como Executar

### 1. Iniciar o Backend

```bash
cd mercadolivre-analyzer/backend
python3 main.py
```

O backend estará disponível em: `http://localhost:8000`

API Documentation (Swagger): `http://localhost:8000/docs`

### 2. Iniciar o Frontend

Em outro terminal:

```bash
cd mercadolivre-analyzer/frontend
npm start
```

O frontend estará disponível em: `http://localhost:3000`

## 📡 Endpoints da API

- `GET /api/search?q={query}` - Buscar produtos
- `GET /api/product/{id}` - Detalhes do produto
- `GET /api/price-history/{id}` - Histórico de preços
- `GET /api/seller/{id}` - Informações do vendedor
- `POST /api/compare` - Comparar produtos
- `GET /api/categories` - Listar categorias

## 🛠️ Tecnologias Utilizadas

### Backend
- **FastAPI**: Framework web moderno e rápido
- **Requests**: Cliente HTTP para API do Mercado Livre
- **BeautifulSoup4**: Web scraping (fallback)
- **SQLite**: Banco de dados para cache e histórico
- **Uvicorn**: Servidor ASGI

### Frontend
- **React**: Biblioteca JavaScript para UI
- **Tailwind CSS**: Framework CSS utilitário
- **Recharts**: Biblioteca de gráficos
- **Axios**: Cliente HTTP

## 📊 Estrutura do Projeto

```
mercadolivre-analyzer/
├── backend/
│   ├── main.py              # Servidor FastAPI
│   ├── ml_api.py            # Cliente API Mercado Livre
│   ├── database.py          # Gerenciador de banco de dados
│   ├── requirements.txt     # Dependências Python
│   └── mercadolivre.db      # Banco SQLite (criado automaticamente)
├── frontend/
│   ├── src/
│   │   ├── App.js           # Componente principal
│   │   ├── services/
│   │   │   └── api.js       # Cliente API
│   │   ├── index.js         # Entry point
│   │   └── index.css        # Estilos globais
│   ├── public/
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## 🎯 Exemplos de Uso

### Buscar Produtos
1. Digite um termo de busca (ex: "notebook")
2. Clique em "Buscar"
3. Visualize os resultados com estatísticas e gráficos

### Comparar Produtos
1. Ative o "Modo Comparação"
2. Selecione 2-5 produtos clicando neles
3. Clique em "Comparar Agora"
4. Veja a análise comparativa detalhada

### Ver Histórico de Preços
1. Clique em um produto da lista
2. O histórico de preços será exibido em gráfico
3. Informações do vendedor também serão carregadas

## 🔒 Segurança

- A aplicação usa a API oficial do Mercado Livre
- Não requer autenticação para consultas públicas
- Dados são armazenados localmente em SQLite
- CORS configurado para desenvolvimento

## 📝 Notas

- O histórico de preços é construído gradualmente conforme você consulta produtos
- A API do Mercado Livre tem limites de taxa (rate limiting)
- Alguns produtos podem não ter todas as informações disponíveis
- O banco de dados SQLite é criado automaticamente na primeira execução

## 🐛 Troubleshooting

### Backend não inicia
- Verifique se todas as dependências foram instaladas: `pip install -r requirements.txt`
- Certifique-se de que a porta 8000 está disponível

### Frontend não conecta ao backend
- Verifique se o backend está rodando em `http://localhost:8000`
- Verifique o console do navegador para erros de CORS

### Produtos não aparecem
- Verifique sua conexão com a internet
- A API do Mercado Livre pode estar temporariamente indisponível
- Tente buscar por termos mais específicos

## 📄 Licença

Este projeto é para fins educacionais e de demonstração.

## 🤝 Contribuições

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues ou pull requests.

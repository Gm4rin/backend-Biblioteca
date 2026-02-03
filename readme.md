# 📚 Backend - API Biblioteca Digital

Este é o servidor Node.js que alimenta a Biblioteca Digital. Ele faz a ponte entre o Frontend (Next.js) e a Google Books API.

## 🚀 Tecnologias
* **Node.js**: Ambiente de execução.
* **Express**: Framework para criação de rotas.
* **Axios**: Cliente HTTP para consumir a API do Google.
* **CORS**: Para permitir o acesso do Frontend.

## 🛠️ Funcionalidades
* **Busca de Livros**: Pesquisa dinâmica com tratamento de erros.
* **Filtro de Livros Grátis**: Integração com filtros nativos da API.
* **Paginação**: Controle de resultados por página (`startIndex`).
* **Ficha Técnica**: Extração de ISBN para leitor embutido.

## 💻 Como rodar
1. `npm install`
2. `node server.js`

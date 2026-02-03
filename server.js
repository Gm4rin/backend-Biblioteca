const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('✅ Backend Online - API de Livros Pronta!');
});

// ROTA DE BUSCA (Atualizada para aceitar o filtro "Grátis")
app.get('/livros', async (req, res) => {
    let { q, filter, page = 1 } = req.query; // Pega o termo e o filtro da URL
    
    const termoBusca = (q && q !== "undefined" && q.trim() !== "") ? q : "tecnologia";
    
    const paginaNum = Number(page) || 1;
    const itensPorPagina = 15;
    const startIndex = (Number(page) - 1) * itensPorPagina;
    
    console.log(` Buscando no Google: "${termoBusca}" | Página: ${paginaNum}`);
    
    try{   
        let urlGoogle = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(termoBusca)}&startIndex=${startIndex}&maxResults=${itensPorPagina}&country=BR}`;
        
        if (filter) {
            urlGoogle += `&filter=${filter}`;
        }

        const response = await axios.get(urlGoogle, { timeout: 10000 });

        const itens =  response.data.items || [];
 
         
        const livros = itens.map(item => ({
            id: item.id,
            titulo: item.volumeInfo?.title || "Sem título",
            autor: item.volumeInfo?.authors ? item.volumeInfo.authors[0] : "Desconhecido", 
            capa: item.volumeInfo?.imageLinks?.thumbnail?.replace('http:', 'https:') || "https://via.placeholder.com/150",
        }));

        console.log(` Encontrados: ${livros.length} livros.`);
        res.json(livros);

    } catch (error) {
        console.error("ERRO NO GOOGLE :", error.message);
        res.json([]);
    }
});

// ROTA DE DETALHES (Com a lógica do ISBN para a Open Library)
app.get('/livros/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const response = await axios.get(`https://www.googleapis.com/books/v1/volumes/${id}?country=BR`);
        const item = response.data;

        // EXTRAÇÃO MANUAL DO ISBN (Essencial para o botão roxo)
        const identificadores = item.volumeInfo?.industryIdentifiers || [];
        const isbn13 = identificadores.find(i => i.type === "ISBN_13")?.identifier;
        const isbn10 = identificadores.find(i => i.type === "ISBN_10")?.identifier;

        // Lógica de Preço
        let textoPreco = "Indisponível";
        if (item.saleInfo?.saleability === "FREE") {
            textoPreco = "GRÁTIS";
        } else if (item.saleInfo?.listPrice?.amount) {
            textoPreco = `R$ ${item.saleInfo.listPrice.amount.toFixed(2)}`;
        }

        const livroDetalhado = {
            id: item.id,
            isbn: isbn13 || isbn10 || null, // Manda o ISBN para o front
            titulo: item.volumeInfo?.title || "Sem título",
            subtitulo: item.volumeInfo?.subtitle || "",
            autores: Array.isArray(item.volumeInfo?.authors) ? item.volumeInfo.authors : ["Autor Desconhecido"],
            editora: item.volumeInfo?.publisher || "Não informada",
            publicacao: item.volumeInfo?.publishedDate || "Data desconhecida",
            descricao: item.volumeInfo?.description || "Sem descrição disponível.",
            paginas: item.volumeInfo?.pageCount || 0,
            capaGrande: item.volumeInfo?.imageLinks?.extraLarge || 
                        item.volumeInfo?.imageLinks?.large || 
                        item.volumeInfo?.imageLinks?.thumbnail?.replace('http:', 'https:') || 
                        "https://via.placeholder.com/300x450?text=Sem+Capa",
            preco: textoPreco,
            eGratis: item.saleInfo?.saleability === 'FREE',
            temPdf: item.accessInfo?.pdf?.isAvailable || false, 
            linkLeitura: item.accessInfo?.webReaderLink || null,
            linkCompra: item.saleInfo?.buyLink || null,
        };

        res.json(livroDetalhado);
    } catch (error) {
        console.error("ERRO NO SERVIDOR:", error.message);
        res.status(500).json({ error: "Erro interno ao processar livro" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
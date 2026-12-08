const express = require('express');
const cors = require('cors');
const pinterestScraper = require('pinterest-scraper-api');

const app = express();
app.use(cors());
app.use(express.json());

const ok = (res, data) => res.json({ success: true, data });
const fail = (res, code, msg) => res.status(code).json({ success: false, error: msg });

// ==========================================
// ENDPOINT: PINTEREST SEARCH (Multi-Page)
// ==========================================
app.get('/api/pinterest/search', async (req, res) => {
    const { query, limit } = req.query;

    if (!query) return fail(res, 400, 'Parameter query wajib diisi');

    // Default 20 gambar per halaman, max 50
    const maxResults = Math.min(parseInt(limit) || 20, 50);

    try {
        // Panggil scraper
        const images = await pinterestScraper.searchPinterest(query, maxResults);

        if (!images || images.length === 0) {
            return fail(res, 404, 'Gambar tidak ditemukan untuk kata kunci tersebut');
        }

        // Format response agar frontend mudah render
        const formattedImages = images.map(img => ({
            id: img.id,
            title: img.title || 'Untitled',
            image_url: img.imageUrl,
            original_url: img.originalUrl,
            author: img.author || 'Unknown',
            width: img.width,
            height: img.height
        }));

        ok(res, {
            query: query,
            count: formattedImages.length,
            images: formattedImages
        });

    } catch (error) {
        console.error('Pinterest Search Error:', error.message);
        fail(res, 500, error.message || 'Gagal mencari gambar di Pinterest');
    }
});

// ==========================================
// ROOT: Info API
// ==========================================
app.get('/', (req, res) => {
    res.json({
        success: true,
        name: 'Pinterest Search API',
        endpoints: [
            { path: '/api/pinterest/search', param: '?query=kucing&limit=20', desc: 'Cari gambar Pinterest' }
        ]
    });
});

// 404 handler
app.use((req, res) => fail(res, 404, 'Endpoint tidak ditemukan'));

// Run (localhost)
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`✅ Pinterest API berjalan di http://localhost:${PORT}`);
    });
}

module.exports = app;
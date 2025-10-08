require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const NodeCache = require('node-cache');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8001;
const NEWS_API_KEY = process.env.NEWS_API_KEY;
const CACHE_TTL = parseInt(process.env.CACHE_TTL) || 180; // 3 minutes in seconds

// Initialize cache with 3-minute TTL
const cache = new NodeCache({ stdTTL: CACHE_TTL, checkperiod: 60 });

// Initialize SQLite database
const dbPath = path.join(__dirname, 'news_aggregator.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initDatabase();
  }
});

// Create bookmarks table if it doesn't exist
function initDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      source TEXT,
      urlToImage TEXT,
      description TEXT,
      publishedAt TEXT,
      saved_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating table:', err);
    } else {
      console.log('Bookmarks table ready');
    }
  });
}

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// News API proxy endpoint
app.get('/api/news', async (req, res) => {
  try {
    const { q, country, category, sources, from, to, sortBy, page = 1, pageSize = 20 } = req.query;

    // Create cache key from query parameters
    const cacheKey = JSON.stringify({ q, country, category, sources, from, to, sortBy, page, pageSize });
    
    // Check cache first
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      console.log('Serving from cache');
      return res.json({ ...cachedData, fromCache: true });
    }

    // Determine which NewsAPI endpoint to use
    let endpoint = 'https://newsapi.org/v2/top-headlines';
    const params = {
      apiKey: NEWS_API_KEY,
      page,
      pageSize
    };

    // If search query is present, use everything endpoint
    if (q) {
      endpoint = 'https://newsapi.org/v2/everything';
      params.q = q;
    }

    // Add optional parameters
    if (country && !q) params.country = country;
    if (category && !q) params.category = category;
    if (sources) params.sources = sources;
    if (from) params.from = from;
    if (to) params.to = to;
    if (sortBy) params.sortBy = sortBy;

    console.log('Fetching from NewsAPI:', endpoint, params);

    // Fetch from NewsAPI
    const response = await axios.get(endpoint, { params });

    // Cache the response
    cache.set(cacheKey, response.data);

    res.json({ ...response.data, fromCache: false });
  } catch (error) {
    console.error('Error fetching news:', error.response?.data || error.message);
    
    if (error.response?.status === 429) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: 'Too many requests to the news API. Please try again later.',
        retryAfter: error.response.headers['retry-after'] || '60'
      });
    }

    if (error.response?.status === 401) {
      return res.status(401).json({
        error: 'Invalid API key',
        message: 'The NEWS_API_KEY is invalid or missing.'
      });
    }

    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch news',
      message: error.response?.data?.message || error.message
    });
  }
});

// Get all bookmarks
app.get('/api/bookmarks', (req, res) => {
  db.all(
    'SELECT * FROM bookmarks ORDER BY saved_at DESC',
    [],
    (err, rows) => {
      if (err) {
        console.error('Error fetching bookmarks:', err);
        return res.status(500).json({ error: 'Failed to fetch bookmarks' });
      }
      res.json({ bookmarks: rows });
    }
  );
});

// Add bookmark
app.post('/api/bookmarks', (req, res) => {
  const { title, url, source, urlToImage, description, publishedAt } = req.body;

  if (!title || !url) {
    return res.status(400).json({ error: 'Title and URL are required' });
  }

  db.run(
    `INSERT INTO bookmarks (title, url, source, urlToImage, description, publishedAt) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [title, url, source, urlToImage, description, publishedAt],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(409).json({ error: 'Article already bookmarked' });
        }
        console.error('Error adding bookmark:', err);
        return res.status(500).json({ error: 'Failed to add bookmark' });
      }
      res.status(201).json({
        message: 'Bookmark added successfully',
        bookmark: { id: this.lastID, title, url, source, urlToImage, description, publishedAt }
      });
    }
  );
});

// Delete bookmark
app.delete('/api/bookmarks/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM bookmarks WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('Error deleting bookmark:', err);
      return res.status(500).json({ error: 'Failed to delete bookmark' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    res.json({ message: 'Bookmark deleted successfully' });
  });
});

// Start server (only if not in test mode)
let server;
if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`News Aggregator Backend running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
    console.log(`Cache TTL: ${CACHE_TTL} seconds`);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM received, closing server...');
    server.close(() => {
      db.close();
      console.log('Server closed');
    });
  });
}

module.exports = { app, db, server };

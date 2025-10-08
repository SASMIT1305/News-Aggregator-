const request = require('supertest');
const { app } = require('./server');

describe('News Aggregator API Tests', () => {
  
  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/api/health');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /api/news', () => {
    it('should fetch top headlines with default parameters', async () => {
      const response = await request(app)
        .get('/api/news')
        .query({ country: 'us', pageSize: 5 });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('articles');
      expect(Array.isArray(response.body.articles)).toBe(true);
    }, 10000);

    it('should search news with query parameter', async () => {
      const response = await request(app)
        .get('/api/news')
        .query({ q: 'technology', pageSize: 5 });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('articles');
    }, 10000);

    it('should use cache on subsequent identical requests', async () => {
      const query = { country: 'us', pageSize: 3 };
      
      // First request
      const response1 = await request(app)
        .get('/api/news')
        .query(query);
      expect(response1.body.fromCache).toBe(false);
      
      // Second request should be from cache
      const response2 = await request(app)
        .get('/api/news')
        .query(query);
      expect(response2.body.fromCache).toBe(true);
    }, 10000);
  });

  describe('Bookmarks API', () => {
    let bookmarkId;

    it('should add a new bookmark', async () => {
      const bookmark = {
        title: 'Test Article',
        url: `https://example.com/test-${Date.now()}`,
        source: 'Test Source',
        description: 'Test description'
      };

      const response = await request(app)
        .post('/api/bookmarks')
        .send(bookmark);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('message');
      expect(response.body.bookmark).toHaveProperty('id');
      bookmarkId = response.body.bookmark.id;
    });

    it('should get all bookmarks', async () => {
      const response = await request(app).get('/api/bookmarks');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('bookmarks');
      expect(Array.isArray(response.body.bookmarks)).toBe(true);
    });

    it('should reject duplicate bookmark URLs', async () => {
      const bookmark = {
        title: 'Duplicate Test',
        url: `https://example.com/test-${Date.now()}`,
        source: 'Test Source'
      };

      // Add first time
      await request(app).post('/api/bookmarks').send(bookmark);

      // Try to add again
      const response = await request(app).post('/api/bookmarks').send(bookmark);
      expect(response.status).toBe(409);
    });

    it('should delete a bookmark', async () => {
      if (bookmarkId) {
        const response = await request(app).delete(`/api/bookmarks/${bookmarkId}`);
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('message');
      }
    });

    it('should return 404 for non-existent bookmark', async () => {
      const response = await request(app).delete('/api/bookmarks/999999');
      expect(response.status).toBe(404);
    });
  });
});

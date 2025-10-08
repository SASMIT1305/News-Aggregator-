// Set NODE_ENV to test before tests run
process.env.NODE_ENV = 'test';
process.env.NEWS_API_KEY = process.env.NEWS_API_KEY || 'test_api_key';
process.env.PORT = '8888'; // Use different port for tests
process.env.CACHE_TTL = '10';

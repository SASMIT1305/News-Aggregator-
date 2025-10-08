// Set NODE_ENV to test before tests run
require('dotenv').config();
process.env.NODE_ENV = 'test';
process.env.PORT = '8888'; // Use different port for tests
process.env.CACHE_TTL = '10';

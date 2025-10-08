# News Aggregator

A production-ready news aggregation web application built with React, Node.js/Express, and SQLite. Features real-time news fetching from NewsAPI.org with advanced filtering, search, bookmarking capabilities, and server-side caching.

## 🚀 Features

### News Browsing
- **Real-time News Fetching**: Get the latest headlines from NewsAPI.org
- **Advanced Search**: Search for specific topics, keywords, or events
- **Smart Filtering**: 
  - Country selection (11 countries supported)
  - Category filtering (Business, Entertainment, Health, Science, Sports, Technology)
  - Date range filtering
  - Sort by newest, relevance, or popularity
- **Pagination**: Browse through results with intuitive pagination controls
- **Beautiful UI**: Modern, responsive design with Tailwind CSS

### Bookmarking
- **Save Articles**: Bookmark interesting articles for later reading
- **Persistent Storage**: SQLite database ensures bookmarks are saved permanently
- **Manage Bookmarks**: View all bookmarks in a dedicated section
- **Quick Actions**: Add/remove bookmarks with one click

### Performance & Security
- **Server-side Proxy**: API keys never exposed to client
- **Smart Caching**: 3-minute TTL cache reduces API calls and improves response times
- **Rate Limit Handling**: Graceful error messages when limits are reached
- **CORS Protection**: Only allowed origins can access the API
- **Error Handling**: Comprehensive error states with user-friendly messages

## 📋 Tech Stack

- **Frontend**: React 18 with Hooks, Tailwind CSS
- **Backend**: Node.js 20 + Express.js
- **Database**: SQLite3 (for bookmarks)
- **Caching**: node-cache (in-memory with TTL)
- **API**: NewsAPI.org
- **Testing**: Jest + Supertest
- **Deployment**: Docker with Nginx

## 🛠️ Prerequisites

- Node.js 20+ and npm/yarn
- NewsAPI.org API key (free tier available)

## 📦 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd news-aggregator
```

### 2. Get NewsAPI Key

1. Visit [NewsAPI.org](https://newsapi.org/register)
2. Sign up for a free account
3. Copy your API key from the dashboard

### 3. Configure Backend

```bash
cd backend-node
yarn install  # or npm install

# Create .env file
cat > .env << EOF
NEWS_API_KEY=your_api_key_here
PORT=8001
NODE_ENV=development
CACHE_TTL=180
EOF
```

### 4. Configure Frontend

```bash
cd ../frontend
yarn install  # or npm install

# Create .env file (if not exists)
cat > .env << EOF
REACT_APP_BACKEND_URL=http://localhost:8001
EOF
```

## 🚀 Running Locally

### Start Backend (Terminal 1)

```bash
cd backend-node
yarn start
# Backend will run on http://localhost:8001
```

### Start Frontend (Terminal 2)

```bash
cd frontend
yarn start
# Frontend will open at http://localhost:3000
```

## 🧪 Testing

### Backend Tests

```bash
cd backend-node
yarn test
```

Tests include:
- Health check endpoint
- News API proxy with caching
- Bookmarks CRUD operations
- Error handling
- Cache verification

### Frontend Tests (Optional)

```bash
cd frontend
yarn test
```

## 🐳 Docker Deployment

### Build Docker Image

```bash
docker build -t news-aggregator .
```

### Run Container

```bash
docker run -d \
  -p 80:80 \
  -e NEWS_API_KEY=your_api_key_here \
  --name news-aggregator \
  news-aggregator
```

The app will be available at `http://localhost`

### Docker Compose (Alternative)

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  news-aggregator:
    build: .
    ports:
      - "80:80"
    environment:
      - NEWS_API_KEY=your_api_key_here
      - NODE_ENV=production
      - CACHE_TTL=180
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "node", "-e", "require('http').get('http://localhost:8001/api/health')"]
      interval: 30s
      timeout: 10s
      retries: 3
```

Run with:
```bash
docker-compose up -d
```

## 📡 API Endpoints

### Backend API (Port 8001)

#### Health Check
```
GET /api/health
Response: { status: "ok", timestamp: "..." }
```

#### Get News
```
GET /api/news?q=bitcoin&country=us&category=technology&page=1&pageSize=20
Parameters:
  - q: Search query (optional)
  - country: Country code (optional, disabled when q is present)
  - category: Category (optional, disabled when q is present)
  - sources: Comma-separated source IDs (optional)
  - from: Date from (YYYY-MM-DD, optional)
  - to: Date to (YYYY-MM-DD, optional)
  - sortBy: publishedAt|relevancy|popularity (optional)
  - page: Page number (default: 1)
  - pageSize: Results per page (default: 20, max: 100)
```

#### Get Bookmarks
```
GET /api/bookmarks
Response: { bookmarks: [...] }
```

#### Add Bookmark
```
POST /api/bookmarks
Body: {
  title: string,
  url: string,
  source: string,
  urlToImage: string,
  description: string,
  publishedAt: string
}
```

#### Delete Bookmark
```
DELETE /api/bookmarks/:id
```

## 🏗️ Project Structure

```
news-aggregator/
├── backend-node/           # Node.js/Express backend
│   ├── server.js          # Main server file
│   ├── server.test.js     # Backend tests
│   ├── package.json       # Backend dependencies
│   ├── .env               # Environment variables (create this)
│   └── news_aggregator.db # SQLite database (auto-created)
├── frontend/              # React frontend
│   ├── src/
│   │   ├── App.js        # Main app component
│   │   ├── App.css       # Styles
│   │   └── index.js      # Entry point
│   ├── public/           # Static assets
│   ├── package.json      # Frontend dependencies
│   └── .env              # Frontend environment (create this)
├── Dockerfile            # Docker configuration
├── nginx.conf            # Nginx config for production
├── start.sh              # Docker start script
├── .dockerignore         # Docker ignore file
└── README.md             # This file
```

## 🔧 Configuration

### Backend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEWS_API_KEY` | Your NewsAPI.org API key | **Required** |
| `PORT` | Backend server port | 8001 |
| `NODE_ENV` | Environment (development/production) | production |
| `CACHE_TTL` | Cache time-to-live in seconds | 180 (3 minutes) |

### Frontend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_BACKEND_URL` | Backend API URL | http://localhost:8001 |

## 📊 Database Schema

### Bookmarks Table (SQLite)

```sql
CREATE TABLE bookmarks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  url TEXT NOT NULL UNIQUE,
  source TEXT,
  urlToImage TEXT,
  description TEXT,
  publishedAt TEXT,
  saved_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🎨 Features in Detail

### Search Functionality
- When a search query is entered, the app uses NewsAPI's `/everything` endpoint
- Country and category filters are automatically disabled during search
- Results can be filtered by date range and sorted by relevance, popularity, or date

### Caching System
- Server-side in-memory cache with 3-minute TTL
- Reduces API calls to NewsAPI (important for free tier with 100 requests/day)
- Cache key includes all query parameters
- `fromCache` flag in response indicates cached results

### Rate Limiting
- Free NewsAPI tier: 100 requests/day
- Graceful error handling with user-friendly messages
- Retry-after headers respected

### Responsive Design
- Mobile-first approach
- Grid layout adapts: 1 column (mobile) → 2 columns (tablet) → 3 columns (desktop)
- Touch-friendly buttons and controls

## 🚨 Troubleshooting

### Backend won't start
- Check if port 8001 is available: `lsof -i :8001`
- Verify NEWS_API_KEY is set in `.env`
- Check logs: `tail -f /var/log/supervisor/backend-node.out.log`

### Frontend can't connect to backend
- Verify `REACT_APP_BACKEND_URL` in frontend `.env`
- Check if backend is running: `curl http://localhost:8001/api/health`
- Check CORS configuration in `server.js`

### No articles returned
- Verify your NewsAPI key is valid
- Check you haven't exceeded rate limits (100 req/day on free tier)
- Try different search terms or filters
- Check backend logs for API errors

### Docker build fails
- Ensure all environment variables are set
- Check Docker has enough memory (recommended: 2GB+)
- Verify all files are present (Dockerfile, nginx.conf, start.sh)

## 📝 Development Notes

### Adding New Features

1. **New Filter Types**: Add to filter constants in `App.js`
2. **Additional API Endpoints**: Add routes in `backend-node/server.js`
3. **Database Changes**: Modify schema in `initDatabase()` function
4. **Styling**: Use Tailwind CSS classes (configured in `tailwind.config.js`)

### Testing Strategy

- **Backend**: Integration tests with supertest
- **Frontend**: Component tests with Jest/React Testing Library
- **E2E**: Consider adding Cypress/Playwright tests

### Performance Optimization

- Cache is already implemented (3-minute TTL)
- Consider adding Redis for distributed caching
- Implement pagination/infinite scroll for better UX
- Add service worker for offline support

## 🔒 Security Considerations

- ✅ API keys stored server-side only
- ✅ CORS configured for allowed origins
- ✅ Input validation on backend
- ✅ SQL injection prevented (parameterized queries)
- ✅ Rate limiting handled gracefully
- ⚠️ Add authentication if deploying publicly
- ⚠️ Consider adding rate limiting middleware
- ⚠️ Use HTTPS in production

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📮 Support

For issues or questions:
- Check the troubleshooting section
- Review NewsAPI documentation: https://newsapi.org/docs
- Open an issue on GitHub

## 🎯 Roadmap

- [ ] User authentication
- [ ] Personal news feeds
- [ ] Advanced filtering (source selection)
- [ ] Dark mode
- [ ] Export bookmarks
- [ ] Email notifications
- [ ] PWA support
- [ ] Multiple language support

---

**Built with ❤️ using React, Node.js, and NewsAPI**

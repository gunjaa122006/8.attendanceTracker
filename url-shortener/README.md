# URL Shortener Service

A production-ready URL shortening service built with Node.js, Express, and MongoDB. Designed for reliability, security, and performance under real-world usage.

## 🎯 Features

- **Collision-Resistant Short Code Generation**: Uses nanoid with custom alphabet (57^7 = ~1.9 trillion combinations)
- **Duplicate Prevention**: Automatically detects and returns existing short URLs for duplicate submissions
- **Secure URL Validation**: Prevents XSS, JavaScript injection, open redirects, and internal URL access
- **Rate Limiting**: Protects against abuse with configurable rate limits
- **Click Tracking**: Tracks usage with click counts and last access timestamps
- **Correct HTTP Semantics**: Supports 301 (permanent) and 302 (temporary) redirects
- **MongoDB Indexing**: Optimized for fast lookups and high-traffic scenarios
- **RESTful API**: Clean, documented endpoints for URL management

## 📋 Prerequisites

- **Node.js**: v18.0.0 or higher
- **MongoDB**: v5.0 or higher (local or MongoDB Atlas)
- **npm**: v9.0.0 or higher

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd url-shortener
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/urlshortener
BASE_URL=http://localhost:3000
SHORT_CODE_LENGTH=7
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 3. Start MongoDB

**Option A: Local MongoDB**
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

**Option B: MongoDB Atlas**
- Update `MONGODB_URI` in `.env` with your Atlas connection string

### 4. Start the Server

**Development mode with auto-reload:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server will be running at `http://localhost:3000`

## 📡 API Documentation

### Base URL
```
http://localhost:3000
```

### Endpoints

#### 1. Create Short URL
**POST** `/api/shorten`

Create a new short URL or return existing one for duplicate submissions.

**Request Body:**
```json
{
  "url": "https://www.example.com/very/long/url/path",
  "redirectType": 301  // Optional: 301 (default) or 302
}
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Short URL created successfully",
  "data": {
    "shortCode": "abc1234",
    "shortUrl": "http://localhost:3000/abc1234",
    "originalUrl": "https://www.example.com/very/long/url/path",
    "redirectType": 301,
    "createdAt": "2026-01-17T10:30:00.000Z"
  }
}
```

**Duplicate Response (200 OK):**
```json
{
  "success": true,
  "message": "URL already exists",
  "data": {
    "shortCode": "abc1234",
    "shortUrl": "http://localhost:3000/abc1234",
    "originalUrl": "https://www.example.com/very/long/url/path",
    "createdAt": "2026-01-17T10:30:00.000Z",
    "clickCount": 42
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid URL format
- `403 Forbidden`: Internal/localhost URL not allowed
- `429 Too Many Requests`: Rate limit exceeded

---

#### 2. Redirect to Original URL
**GET** `/:shortCode`

Redirects to the original URL and increments click count.

**Example:**
```bash
curl -L http://localhost:3000/abc1234
# Redirects to: https://www.example.com/very/long/url/path
```

**Response:**
- `301 Moved Permanently` or `302 Found` (redirects to original URL)
- `404 Not Found`: Short code doesn't exist

---

#### 3. Get URL Metadata
**GET** `/api/urls/:shortCode`

Retrieve metadata for a specific short URL (admin/debug).

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "shortCode": "abc1234",
    "shortUrl": "http://localhost:3000/abc1234",
    "originalUrl": "https://www.example.com/very/long/url/path",
    "redirectType": 301,
    "clickCount": 42,
    "createdAt": "2026-01-17T10:30:00.000Z",
    "lastAccessedAt": "2026-01-17T14:25:00.000Z",
    "isActive": true
  }
}
```

---

#### 4. Get All URLs
**GET** `/api/urls?page=1&limit=10&sortBy=-createdAt`

Retrieve all URLs with pagination.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Results per page, max 100 (default: 10)
- `sortBy` (optional): Sort field (default: -createdAt)
  - `-createdAt`: Newest first
  - `createdAt`: Oldest first
  - `-clickCount`: Most clicked first

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "urls": [
      {
        "shortCode": "abc1234",
        "shortUrl": "http://localhost:3000/abc1234",
        "originalUrl": "https://www.example.com/path",
        "clickCount": 42,
        "createdAt": "2026-01-17T10:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 156,
      "pages": 16
    }
  }
}
```

---

#### 5. Deactivate URL
**DELETE** `/api/urls/:shortCode`

Soft delete (deactivate) a short URL. The short code becomes inaccessible but data is retained.

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Short URL deactivated successfully",
  "data": {
    "shortCode": "abc1234",
    "isActive": false
  }
}
```

---

#### 6. Get Statistics
**GET** `/api/stats`

Get overall service statistics.

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalUrls": 1523,
    "activeUrls": 1498,
    "inactiveUrls": 25,
    "totalClicks": 45621,
    "topUrls": [
      {
        "shortCode": "xyz9876",
        "shortUrl": "http://localhost:3000/xyz9876",
        "originalUrl": "https://popular-site.com",
        "clickCount": 2341
      }
    ]
  }
}
```

---

#### 7. Health Check
**GET** `/health`

Check if the service is running.

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "URL Shortener Service is running",
  "timestamp": "2026-01-17T15:30:00.000Z",
  "uptime": 3600.5
}
```

## 🏗️ Architecture & Design Decisions

### Short Code Generation Strategy

**Collision Resistance:**
- Uses `nanoid` with custom alphabet: `123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz`
- Excludes ambiguous characters: `0`, `O`, `I`, `l`
- 7-character codes = 57^7 ≈ 1.9 trillion unique combinations
- Collision probability at 1M URLs: < 0.00001%
- Automatic retry with collision detection

### Database Schema Design

**Indexes:**
- `shortCode` (unique): O(1) redirect lookups
- `normalizedUrl`: Fast duplicate detection
- Compound index `(shortCode, isActive)`: Optimized active URL queries
- `createdAt`: Time-based queries and analytics
- `clickCount`: Top URLs ranking

**Why these choices:**
- Indexed fields enable sub-millisecond lookups at scale
- Normalized URLs prevent duplicate entries with different formatting
- Soft deletes (isActive flag) preserve data for audits

### URL Normalization

Prevents duplicates for logically identical URLs:
```
https://Example.com/path/ 
https://example.com/path
→ Both normalized to: https://example.com/path
```

**Rules:**
- Lowercase domain
- Remove trailing slashes
- Remove default ports (80, 443)
- Sort query parameters
- Remove fragment identifiers (#)

### Security Measures

1. **URL Validation:**
   - Prevents `javascript:`, `data:`, `vbscript:` protocols
   - Blocks file:// protocol
   - Filters XSS patterns (`<script`, `onerror=`, etc.)

2. **Internal URL Protection:**
   - Blocks localhost and 127.0.0.1
   - Blocks private IP ranges (10.x, 192.168.x, 172.16-31.x)
   - Prevents access to internal services

3. **Rate Limiting:**
   - Global: 200 requests/minute
   - URL creation: 100 requests/15 minutes per IP
   - Configurable trusted IP whitelist

4. **Input Sanitization:**
   - NoSQL injection prevention
   - Request body sanitization
   - URL length limits (max 2048 characters)

### HTTP Redirect Semantics

**301 Moved Permanently (Default):**
- Use when URL ownership is certain
- Browsers cache the redirect
- Better for SEO
- Faster subsequent visits (fewer server requests)

**302 Found (Optional):**
- Use for temporary or trackable campaigns
- Browsers don't cache
- Every click hits the server (more accurate analytics)

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment mode | development |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/urlshortener |
| `BASE_URL` | Base URL for short links | http://localhost:3000 |
| `SHORT_CODE_LENGTH` | Length of generated codes | 7 |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window (ms) | 900000 (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |
| `TRUSTED_IPS` | Comma-separated trusted IPs | (empty) |

## 🚧 Edge Cases Handled

1. **Duplicate URL Submissions**
   - Returns existing short code instead of creating duplicate
   - Based on normalized URL comparison

2. **Short Code Collisions**
   - Automatic retry with new code generation
   - Fails gracefully after 5 attempts

3. **High Redirect Volume**
   - Asynchronous click count updates (don't block redirect)
   - MongoDB atomic operations prevent race conditions

4. **Invalid/Malformed URLs**
   - Comprehensive validation before persistence
   - Clear error messages for debugging

5. **Concurrent Requests**
   - Unique indexes prevent race condition duplicates
   - Transactional consistency maintained

## 🎯 Production Deployment

### 1. Security Enhancements

```env
NODE_ENV=production
```

**Add authentication:**
- Implement API key middleware for admin endpoints
- Protect DELETE and stats endpoints
- Add JWT for user-specific URL management

**Additional rate limiting:**
- Use Redis for distributed rate limiting
- Implement sliding window algorithm
- Add per-user quotas

### 2. Performance Optimization

**MongoDB:**
- Use MongoDB Atlas or replica sets
- Enable connection pooling (already configured)
- Monitor slow queries

**Caching:**
```javascript
// Add Redis caching for hot URLs
const redis = require('redis');
const client = redis.createClient();
// Cache popular short codes in memory
```

**Load Balancing:**
- Deploy behind Nginx or similar
- Enable `trust proxy` (already configured)
- Use PM2 for clustering:
```bash
npm install -g pm2
pm2 start server.js -i max
```

### 3. Monitoring

**Recommended tools:**
- **Application**: PM2, New Relic, or Datadog
- **Database**: MongoDB Atlas monitoring
- **Logs**: Winston, Elasticsearch, Kibana
- **Uptime**: UptimeRobot, Pingdom

### 4. Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file: .env
    depends_on:
      - mongodb
  mongodb:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
volumes:
  mongodb_data:
```

Run:
```bash
docker-compose up -d
```

## 📊 Testing

### Manual API Testing

**Using cURL:**
```bash
# Create short URL
curl -X POST http://localhost:3000/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.example.com/long/path"}'

# Get metadata
curl http://localhost:3000/api/urls/abc1234

# Test redirect
curl -L http://localhost:3000/abc1234
```

**Using Postman:**
- Import collection from documentation
- Set base URL to `http://localhost:3000`
- Test all endpoints

### Load Testing

**Using Apache Bench:**
```bash
# Test redirect performance
ab -n 10000 -c 100 http://localhost:3000/abc1234
```

**Using Artillery:**
```bash
npm install -g artillery
artillery quick --count 100 --num 1000 http://localhost:3000/api/shorten
```

## 🐛 Troubleshooting

### MongoDB Connection Failed
```
Error: MongoServerError: connect ECONNREFUSED
```
**Solution:**
- Ensure MongoDB is running: `mongod --version`
- Check connection string in `.env`
- Verify network access (for Atlas)

### Rate Limit Issues
```
Error: Too many requests from this IP
```
**Solution:**
- Wait for rate limit window to expire (15 minutes)
- Add your IP to `TRUSTED_IPS` in `.env`
- Adjust `RATE_LIMIT_MAX_REQUESTS`

### Short Code Collisions
```
Error: Failed to generate unique short code
```
**Solution:**
- Increase `SHORT_CODE_LENGTH` in `.env`
- Check database for corrupted entries
- Clear duplicate short codes manually

## 📈 Scalability Considerations

**Current capacity:** ~1.9 trillion unique URLs with 7-character codes

**To scale beyond:**
1. Increase `SHORT_CODE_LENGTH` to 8 (57^8 = 111 trillion)
2. Implement sharding in MongoDB
3. Add Redis caching layer for hot URLs
4. Use CDN for redirect endpoints
5. Deploy across multiple regions

## 📝 License

MIT License - See LICENSE file for details

## 👨‍💻 Author

CHARUSAT University Student
Day 7 Project - Backend Development Series

---

**Note:** This is a production-ready implementation. In a real-world scenario, add:
- Comprehensive test suite (Jest, Mocha)
- CI/CD pipeline
- SSL/TLS certificates
- Custom domain support
- URL expiration feature
- Analytics dashboard
- User authentication system

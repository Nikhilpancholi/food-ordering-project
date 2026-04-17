# Production Deployment Checklist

## Pre-Deployment Verification

### Code Quality
- [ ] All files have no syntax errors
- [ ] No console.log() statements left in production code
- [ ] No hardcoded credentials (API keys, passwords)
- [ ] All dependencies versions pinned in package.json
- [ ] No unused imports or variables
- [ ] Code follows consistent style/conventions

### Backend Setup (.env)
```env
# ./backend/.env
MONGODB_URI=your_mongodb_production_uri
JWT_SECRET=your_strong_secret_key_min_32_chars
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_ENDPOINT_URL=your_endpoint_url
PORT=3000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
```

**Checklist:**
- [ ] MongoDB connection string is production database
- [ ] JWT_SECRET is at least 32 characters, random, unique
- [ ] ImageKit credentials are valid and active
- [ ] All env vars are set
- [ ] NODE_ENV=production is set
- [ ] FRONTEND_URL is correct domain

### Frontend Setup (vite.config.js)
```javascript
// Should have proper build configuration
- [ ] Base URL is correct
- [ ] API endpoint pointing to production backend
- [ ] Build optimization enabled
- [ ] Source maps disabled in production
```

### Backend Files - Security
```javascript
// Routes
- [ ] All sensitive routes protected with authentication
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] CORS configured securely

// Controllers
- [ ] Error messages don't leak sensitive info
- [ ] Proper HTTP status codes
- [ ] All async/await has try-catch
- [ ] SQL injection/NoSQL injection prevented

// Middleware
- [ ] Authentication middleware working
- [ ] Error handling middleware set up
- [ ] CORS middleware properly configured
- [ ] Request logging middleware enabled
```

### Frontend Files - Security
```javascript
- [ ] No sensitive data in localStorage
- [ ] API calls use https:// in production
- [ ] withCredentials true for cookie-based auth
- [ ] Proper error handling on all API calls
- [ ] No console.error() with sensitive data
- [ ] XSS protection in place
```

## Database Setup

### MongoDB Configuration
- [ ] Database created and accessible
- [ ] Collections indexed appropriately
  - [ ] foodpartners: unique index on email
  - [ ] food: index on foodPartner and createdAt
  - [ ] likes: unique compound index on (userId, foodId)
- [ ] Backups configured
- [ ] Monitoring enabled
- [ ] Connection pooling configured

### Collections Exist
```bash
# Verify with mongodb compass or mongosh
- [ ] db.foodpartners (with at least 1 document)
- [ ] db.food (can be empty)
- [ ] db.likes (can be empty)
- [ ] db.users (can be empty)
```

## Deployment Platforms

### Option 1: Vercel (Frontend)
```bash
# Steps
1. Push code to GitHub
2. Connect repo to Vercel
3. Add environment variables
4. Deploy
```

- [ ] GitHub repository connected
- [ ] Environment variables added (VITE_API_URL)
- [ ] Build command: `npm run build`
- [ ] Output directory: `dist`
- [ ] Auto-deploy on git push enabled

### Option 2: Render/Railway (Backend)
```bash
# Steps
1. Push code to GitHub
2. Connect backend to Render/Railway
3. Add environment variables
4. Set start command: node server.js
5. Deploy
```

- [ ] GitHub connected
- [ ] Environment variables added (all from .env)
- [ ] Start command: `node server.js`
- [ ] Node version: 16+
- [ ] mongoDB URI points to production database

### Option 3: Docker (Both)

**Backend Dockerfile:**
```dockerfile
- [ ] Based on node:18-alpine
- [ ] package.json copied
- [ ] npm ci (not npm install)
- [ ] npm run build if applicable
- [ ] Exposes correct port
- [ ] Health check configured
```

**Frontend Dockerfile:**
```dockerfile
- [ ] Multi-stage build (build + serve)
- [ ] Build stage uses node:18
- [ ] Production stage uses nginx:alpine
- [ ] Environment variables baked in
- [ ] Serves on port 80
```

**Docker Compose:**
- [ ] Database service (if self-hosted MongoDB)
- [ ] Backend service
- [ ] Frontend service
- [ ] Network configuration
- [ ] Volume mounts for persistence

## SSL/HTTPS

- [ ] SSL certificate obtained (Let's Encrypt)
- [ ] HTTPS configured on backend
- [ ] HTTPS configured on frontend
- [ ] HTTP redirects to HTTPS
- [ ] All API calls use https://
- [ ] Cookies set with Secure flag
- [ ] HSTS header configured

## Performance Optimization

### Backend
- [ ] Database connection pooling
- [ ] Query optimization (indexes)
- [ ] Response compression (gzip)
- [ ] Caching headers set properly
- [ ] API versioning implemented
- [ ] Pagination implemented for list endpoints

### Frontend
- [ ] Build optimization (npm run build works)
- [ ] CSS minified
- [ ] JavaScript minified/bundled
- [ ] Images optimized
- [ ] Lazy loading for images/videos
- [ ] Service worker for offline support
- [ ] CDN configured for static assets

### Monitoring
- [ ] Uptime monitoring enabled
- [ ] Error tracking (Sentry/LogRocket)
- [ ] Performance monitoring (Google Analytics)
- [ ] Server logs being collected
- [ ] Database monitoring enabled

## Security Hardening

### Backend
- [ ] Rate limiting implemented
- [ ] CORS properly configured
- [ ] CSRF protection if needed
- [ ] Input sanitization
- [ ] SQL/NoSQL injection prevention
- [ ] XSS protection
- [ ] Security headers set
  - X-Frame-Options: DENY
  - X-Content-Type-Options: nosniff
  - Strict-Transport-Security
  - Content-Security-Policy

### Frontend
- [ ] Secrets not in code
- [ ] API keys not exposed
- [ ] JWT tokens in HTTP-only cookies (not localStorage)
- [ ] HTTPS only for APIs
- [ ] CSP headers configured

### Database
- [ ] Authentication enabled on MongoDB
- [ ] IP whitelist configured
- [ ] Regular backups scheduled
- [ ] Encryption at rest enabled (if available)
- [ ] Encryption in transit enabled

## Testing Pre-Deployment

### Manual Testing
- [ ] Food partner registration works
- [ ] Login works and redirects correctly
- [ ] Upload reel works end-to-end
- [ ] Profile update works
- [ ] Delivery links update works
- [ ] Profile image upload works
- [ ] Reel edit works
- [ ] Reel delete works
- [ ] Stats calculations correct
- [ ] Logout works

### Automated Tests
- [ ] Unit tests pass (if created)
- [ ] Integration tests pass (if created)
- [ ] API endpoint tests pass (if created)
- [ ] E2E tests pass (if created)

```bash
# Run tests before deployment
npm test              # Frontend
npm run test         # Backend (if configured)
```

### Performance Tests
- [ ] Page load time < 3s
- [ ] API response time < 500ms
- [ ] Video upload < 30s for 50MB
- [ ] Database queries optimized
- [ ] No memory leaks in frontend

## Post-Deployment Verification

### Access & Functionality
- [ ] Frontend accessible at: https://your-domain.com
- [ ] Backend API accessible at: https://api.your-domain.com
- [ ] Login page loads
- [ ] Registration works
- [ ] Dashboard loads after login
- [ ] All tabs functional

### Data Persistence
- [ ] Upload reel → refresh page → reel still there
- [ ] Update profile → refresh → changes persist
- [ ] Upload image → refresh → image persists
- [ ] Data visible in production database

### Error Testing
- [ ] Stop backend → frontend shows error message
- [ ] Invalid credentials → shows error
- [ ] Large file upload → shows size error
- [ ] Network throttle → proper handling

### Monitoring
- [ ] Error tracking showing zero errors
- [ ] Performance metrics normal
- [ ] Server response times acceptable
- [ ] Database queries performant
- [ ] No 5xx errors in logs

## Maintenance Post-Deployment

### Regular Tasks
- [ ] Check logs daily first week
- [ ] Monitor error tracking
- [ ] Review performance metrics
- [ ] Update dependencies monthly
- [ ] Database backups verified
- [ ] SSL certificate renewal (if auto)

### Scheduled Tasks
- [ ] Database backup daily
- [ ] Analytics review weekly
- [ ] Security updates monthly
- [ ] Code review quarterly

### Documentation
- [ ] Deployment guide written
- [ ] Runbook created for common issues
- [ ] Recovery procedures documented
- [ ] Team trained on deployment

## Rollback Plan

**If Issues Found:**

### Frontend Rollback
```bash
1. Go to Vercel/hosting dashboard
2. Select previous deployment
3. Click "Redeploy" or "Promote to Production"
4. Wait for deployment to complete
```

### Backend Rollback
```bash
1. Go to Render/Railway dashboard
2. Select previous deployment
3. Click "Redeploy" or switch to previous version
4. Monitor backend logs
```

### Database Rollback (if backup)
```bash
# Use MongoDB professional backup
mongorestore --uri "mongodb+srv://..." ./backup/
```

## Security Checklist

- [ ] All API endpoints have proper auth
- [ ] No hardcoded secrets in repo
- [ ] Environment variables secured
- [ ] Database only accessible internally
- [ ] No console.log with sensitive data
- [ ] HTTPS enforced everywhere
- [ ] CORS restricted to frontend domain
- [ ] Rate limiting prevents abuse
- [ ] SQL/NoSQL injection prevented
- [ ] XSS prevention headers set
- [ ] CSRF tokens if needed
- [ ] Regular security audits scheduled

## Performance Checklist

- [ ] Frontend bundle size < 500KB
- [ ] API endpoints < 10 queries per call
- [ ] Database indexes optimized
- [ ] Caching headers configured
- [ ] CDN used for static assets
- [ ] Images optimized
- [ ] Lazy loading implemented
- [ ] Gzip compression enabled
- [ ] No N+1 query problems
- [ ] Connection pooling enabled

## Final Sign-Off

**Backend:**
- [ ] Code reviewed
- [ ] Tests pass
- [ ] Deployment checklist complete
- [ ] Secrets configured
- [ ] Database migrated
- [ ] Monitoring active
- **Status:** READY FOR PRODUCTION ✅

**Frontend:**
- [ ] Code reviewed
- [ ] Tests pass
- [ ] Build succeeds
- [ ] Environment configured
- [ ] Performance acceptable
- [ ] Error tracking enabled
- **Status:** READY FOR PRODUCTION ✅

**Database:**
- [ ] Backup configured
- [ ] Performance verified
- [ ] Security hardened
- [ ] Monitoring active
- **Status:** READY FOR PRODUCTION ✅

---

## Quick Deployment Commands

```bash
# Build backend
cd backend
npm install
npm start

# Build frontend
cd frontend
npm install
npm run build
# Then deploy dist/ folder

# Local testing before deployment
# Terminal 1
cd backend && npm start

# Terminal 2
cd frontend && npm run dev

# Then test at http://localhost:5176
```

---

## Deployment Timeline

**Week 1 - Pre-Deployment:**
- Monday-Wednesday: Code finalization
- Thursday: Testing completion
- Friday: Documentation finalized

**Week 2 - Deployment:**
- Monday: Infrastructure setup
- Tuesday: Data migration
- Wednesday: Staging deployment
- Thursday: Performance testing
- Friday: Production deployment

**Week 3 - Monitoring:**
- Daily error log review
- Performance monitoring
- User feedback collection

---

**Deployment Checklist Version:** 1.0
**Last Updated:** [Current Date]
**Status:** Production Ready for Deployment

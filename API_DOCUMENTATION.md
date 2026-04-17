# API Endpoints Documentation

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication Endpoints

### 1. User Registration
**Endpoint:** `POST /auth/signup`
```json
Request:
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "secure_password"
}

Response (201):
{
  "status": "SUCCESS",
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "fullName": "John Doe",
      "email": "john@example.com"
    },
    "token": "jwt_token"
  }
}
```

### 2. User Login
**Endpoint:** `POST /auth/login`
```json
Request:
{
  "email": "john@example.com",
  "password": "secure_password"
}

Response (200):
{
  "status": "SUCCESS",
  "message": "Login successful",
  "data": {
    "user": { "id": "user_id", ... },
    "token": "jwt_token"
  }
}
```

### 3. User Logout
**Endpoint:** `GET /auth/logout`

### 4. Food Partner Registration
**Endpoint:** `POST /auth/foodpartner/register`
```json
Request:
{
  "name": "Restaurant Name",
  "contactName": "John Doe",
  "email": "partner@restaurant.com",
  "phone": "9876543210",
  "address": "123 Food Street",
  "password": "secure_password"
}

Response (201):
{
  "status": "SUCCESS",
  "message": "Food partner registered successfully",
  "data": {
    "partner": {
      "id": "partner_id",
      "name": "Restaurant Name",
      "email": "partner@restaurant.com",
      "phone": "9876543210"
    },
    "token": "jwt_token"
  }
}
```

### 5. Food Partner Login
**Endpoint:** `POST /auth/foodpartner/login`
```json
Request:
{
  "email": "partner@restaurant.com",
  "password": "secure_password"
}

Response (200):
Similar to registration response
```

### 6. Food Partner Logout
**Endpoint:** `GET /auth/foodpartner/logout`

### 7. Get Partner Profile ⭐ (Protected - Food Partner Only)
**Endpoint:** `GET /auth/foodpartner/profile`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response (200):**
```json
{
  "status": "SUCCESS",
  "message": "Profile fetched successfully",
  "data": {
    "profile": {
      "id": "partner_id",
      "name": "Restaurant Name",
      "contactName": "John Doe",
      "email": "partner@restaurant.com",
      "phone": "9876543210",
      "address": "123 Food Street",
      "zomatoUrl": "https://www.zomato.com/...",
      "swiggtyUrl": "https://www.swiggy.com/...",
      "profileImage": "https://imagekit.io/...",
      "stats": {
        "reelCount": 15,
        "totalLikes": 324
      }
    }
  }
}
```

### 8. Update Partner Profile ⭐ (Protected - Food Partner Only)
**Endpoint:** `PUT /auth/foodpartner/profile`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Updated Restaurant Name",
  "contactName": "Jane Doe",
  "phone": "9876543211",
  "address": "456 New Food Street"
}
```

**Response (200):**
```json
{
  "status": "SUCCESS",
  "message": "Profile updated successfully",
  "data": {
    "profile": { /* updated profile object */ }
  }
}
```

### 9. Update Delivery Links ⭐ (Protected - Food Partner Only)
**Endpoint:** `PUT /auth/foodpartner/delivery-links`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request:**
```json
{
  "zomatoUrl": "https://www.zomato.com/restaurants/...",
  "swiggtyUrl": "https://www.swiggy.com/restaurants/..."
}
```

**Validation Rules:**
- At least one URL required
- Must be valid HTTPS URLs
- Must contain domain name

**Response (200):**
```json
{
  "status": "SUCCESS",
  "message": "Delivery links updated successfully",
  "data": {
    "zomatoUrl": "https://www.zomato.com/...",
    "swiggtyUrl": "https://www.swiggy.com/..."
  }
}
```

### 10. Upload Profile Image ⭐ (Protected - Food Partner Only)
**Endpoint:** `PUT /auth/foodpartner/profile-image`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `profileImage`: File (max 5MB, JPG/PNG/WebP)

**Response (200):**
```json
{
  "status": "SUCCESS",
  "message": "Profile image updated successfully",
  "data": {
    "profileImage": "https://imagekit.io/path/to/image.jpg"
  }
}
```

## Food/Reel Endpoints

### 11. Create Reel ⭐ (Protected - Food Partner Only)
**Endpoint:** `POST /food/create`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `name`: String (required, max 50 chars)
- `description`: String (required, max 200 chars)
- `price`: Number (required)
- `video`: File (required, max 50MB, MP4/WebM/AVI)

**Response (201):**
```json
{
  "status": "SUCCESS",
  "message": "Reel created successfully",
  "data": {
    "reel": {
      "id": "reel_id",
      "name": "Chocolate Cake",
      "description": "Delicious home-made chocolate cake",
      "price": 299,
      "video": "https://imagekit.io/...",
      "foodPartner": "partner_id",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

### 12. Get All Reels (Public)
**Endpoint:** `GET /food/get-all`

**Query Parameters:**
- `page`: Number (default: 1)
- `limit`: Number (default: 10)

**Response (200):**
```json
{
  "status": "SUCCESS",
  "message": "Reels fetched successfully",
  "data": {
    "reels": [ /* array of reel objects */ ],
    "total": 50,
    "page": 1,
    "pages": 5
  }
}
```

### 13. Get All Reels With Like Stats (Public)
**Endpoint:** `GET /food/get-all-with-likes`

**Query Parameters:**
- `page`: Number (default: 1)
- `limit`: Number (default: 10)

**Response (200):**
```json
{
  "status": "SUCCESS",
  "message": "Reels with likes fetched successfully",
  "data": {
    "reels": [
      {
        "id": "reel_id",
        "name": "Chocolate Cake",
        "description": "...",
        "price": 299,
        "video": "...",
        "likeCount": 24,
        "foodPartner": {
          "id": "partner_id",
          "name": "Restaurant Name",
          "profileImage": "..."
        },
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

### 14. Get Partner's Reels ⭐ (Protected - Food Partner Only)
**Endpoint:** `GET /food/partner/my-reels`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response (200):**
```json
{
  "status": "SUCCESS",
  "message": "Partner reels fetched successfully",
  "data": {
    "reels": [
      {
        "id": "reel_id",
        "name": "Chocolate Cake",
        "description": "...",
        "price": 299,
        "video": "...",
        "likeCount": 24,
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "total": 15
  }
}
```

### 15. Update Reel ⭐ (Protected - Food Partner Only)
**Endpoint:** `PUT /food/partner/update-reel/:reelId`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**URL Parameters:**
- `reelId`: String (required)

**Request:**
```json
{
  "name": "Updated Cake Name",
  "description": "Updated description",
  "price": 349
}
```

**Validation:**
- Only owner can update
- Name: max 50 chars
- Description: max 200 chars
- Price: positive number

**Response (200):**
```json
{
  "status": "SUCCESS",
  "message": "Reel updated successfully",
  "data": {
    "reel": { /* updated reel object */ }
  }
}
```

### 16. Delete Reel ⭐ (Protected - Food Partner Only)
**Endpoint:** `DELETE /food/partner/delete-reel/:reelId`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**URL Parameters:**
- `reelId`: String (required)

**Response (200):**
```json
{
  "status": "SUCCESS",
  "message": "Reel deleted successfully",
  "data": {
    "deletedReelId": "reel_id"
  }
}
```

**Behavior:**
- Deletes all associated likes (cascade delete)
- Only owner can delete
- Returns 403 if not owner

### 17. Toggle Like on Reel ⭐ (Protected - User Only)
**Endpoint:** `POST /food/toggle-like/:foodId`

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**URL Parameters:**
- `foodId`: String (required)

**Response (200):**
```json
{
  "status": "SUCCESS",
  "message": "Like toggled successfully",
  "data": {
    "liked": true,
    "likeCount": 25
  }
}
```

## Error Responses

### 400 - Bad Request
```json
{
  "status": "FAILED",
  "message": "Validation error or missing required fields"
}
```

### 401 - Unauthorized
```json
{
  "status": "FAILED",
  "message": "Token not provided or invalid"
}
```

### 403 - Forbidden
```json
{
  "status": "FAILED",
  "message": "You are not authorized to perform this action"
}
```

### 404 - Not Found
```json
{
  "status": "FAILED",
  "message": "Requested resource not found"
}
```

### 409 - Conflict
```json
{
  "status": "FAILED",
  "message": "Email already registered"
}
```

### 500 - Server Error
```json
{
  "status": "FAILED",
  "message": "Internal server error"
}
```

## Authentication Notes

### JWT Token
- Token included in Authorization header: `Bearer <token>`
- Also stored in HTTP-only cookies for security
- All protected endpoints require valid token
- Token expires in 7 days (configurable)

### Protected Endpoints
- Marked with ⭐ in this documentation
- Require valid JWT token
- Food partner routes need partner JWT
- User routes need user JWT
- Trying to access with wrong role returns 403

### CORS Configuration
```
withCredentials: true
- Allows credentials in cross-origin requests
- Cookies sent with each request
- Required for API communication
```

## Usage Examples

### Example 1: Complete Flow - Food Partner
```bash
# 1. Register
POST /api/v1/auth/foodpartner/register
{ "name": "Pizza Palace", "email": "pizza@rest.com", ... }
→ Returns JWT token in response + cookie

# 2. Create Reel
POST /api/v1/food/create
Headers: { Authorization: "Bearer <token>" }
Form: { name: "Margherita", description: "...", video: <file> }
→ Returns reel object

# 3. Get My Reels
GET /api/v1/food/partner/my-reels
Headers: { Authorization: "Bearer <token>" }
→ Returns array of my reels

# 4. Update Reel
PUT /api/v1/food/partner/update-reel/reel_id
Headers: { Authorization: "Bearer <token>" }
{ "name": "Updated Name", ... }
→ Returns updated reel

# 5. Get Profile
GET /api/v1/auth/foodpartner/profile
Headers: { Authorization: "Bearer <token>" }
→ Returns profile with stats
```

### Example 2: User - Like Reel
```bash
# 1. Login
POST /api/v1/auth/login
{ "email": "user@example.com", "password": "..." }
→ Returns user JWT token

# 2. Get All Reels
GET /api/v1/food/get-all-with-likes
→ Returns array of reels with like counts

# 3. Like a Reel
POST /api/v1/food/toggle-like/reel_id
Headers: { Authorization: "Bearer <user_token>" }
→ Returns { liked: true, likeCount: 25 }

# 4. Unlike (Same endpoint)
POST /api/v1/food/toggle-like/reel_id
Headers: { Authorization: "Bearer <user_token>" }
→ Returns { liked: false, likeCount: 24 }
```

## Testing with cURL

### Register Food Partner
```bash
curl -X POST http://localhost:3000/api/v1/auth/foodpartner/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pizza Palace",
    "contactName": "John",
    "email": "pizza@example.com",
    "phone": "9876543210",
    "address": "123 Main St",
    "password": "password123"
  }' \
  -c cookies.txt
```

### Upload Reel
```bash
curl -X POST http://localhost:3000/api/v1/food/create \
  -H "Authorization: Bearer <token>" \
  -F "name=Margherita Pizza" \
  -F "description=Authentic Italian pizza" \
  -F "price=299" \
  -F "video=@/path/to/video.mp4" \
  -b cookies.txt
```

### Get Profile
```bash
curl -X GET http://localhost:3000/api/v1/auth/foodpartner/profile \
  -H "Authorization: Bearer <token>" \
  -b cookies.txt
```

## API Rate Limiting
- Currently no rate limiting implemented
- Recommended for production: 100 requests per 15 minutes per IP

## Pagination
- Default page: 1
- Default limit: 10
- Max limit: 100
- Ensure `page >= 1`

## File Upload Limits
- **Videos**: Max 50MB
- **Images**: Max 5MB
- **Supported Video Formats**: MP4, WebM, AVI
- **Supported Image Formats**: JPG, PNG, WebP

## Best Practices
1. Always include Content-Type header
2. Validate inputs on frontend before sending
3. Handle error responses appropriately
4. Store JWT token securely
5. Make API calls with withCredentials: true
6. Implement retry logic for network failures
7. Use pagination for large datasets

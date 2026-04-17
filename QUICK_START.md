# 🚀 Quick Start Guide - Instagram Reels + Zomato

## 📌 What's New?

Your food ordering app now has:
1. **Reels Feed** - Instagram-style grid of food videos
2. **Like System** - Users can like their favorite reels
3. **Restaurant Profiles** - View all reels from a restaurant in grid format
4. **Delivery Links** - Direct links to order on Zomato and Swiggy

---

## 🎯 Quick Setup

### 1. Update Restaurant Profile (As Restaurant Owner)

Before everything works, food partners need to add their delivery URLs:

**Database Update Needed:**
```javascript
// Update your restaurant in MongoDB
db.foodpartners.updateOne(
  { _id: ObjectId("your_partner_id") },
  { 
    $set: {
      zomatoUrl: "https://www.zomato.com/...",
      swiggtyUrl: "https://www.swiggy.com/...",
      profileImage: "https://imagekit.io/path/to/image.jpg"
    }
  }
)
```

Or create an update profile API endpoint (recommended for production)

---

## 🎬 User Flows

### Flow 1: Browse Reels & Like

```
1. User Login
   ↓
2. Visit /reels
   ↓
3. See grid of food reels
   ↓
4. Click ❤️ heart to like
   ↓
5. Count increases instantly
   ↓
6. Click "View Store" to see restaurant
```

### Flow 2: View Restaurant Profile

```
1. From ReelsFeed, click "View Store"
   OR
2. Navigate to /restaurant/[restaurantId]
   ↓
3. See restaurant details:
   - Name, address, phone, email
   - Zomato & Swiggy links with icons
   - All reels in grid format
   ↓
4. Like individual reels (if logged in)
   ↓
5. Click Zomato/Swiggy link to order
```

### Flow 3: Order Food

```
1. View restaurant profile
   ↓
2. See Zomato and Swiggy buttons
   ↓
3. Click one
   ↓
4. Opens in new tab → redirect to platform
   ↓
5. Complete order on Zomato/Swiggy
```

---

## 🔑 New Routes

| Route | Purpose | Auth Required |
|-------|---------|---------------|
| `/reels` | Main feed in grid layout | No |
| `/restaurant/:partnerId` | Restaurant profile with reel grid | No |
| `/` | Home (vertical scroll) | No |

---

## 🔗 New API Endpoints

### 1. Get All Reels (Public)
```
GET /api/v1/food/get-all
```
Returns: `[{ _id, name, description, price, video, foodPartner }, ...]`

### 2. Get Reels with Like Status (Auth Required)
```
GET /api/v1/food/get-all-with-likes
Headers: Cookie: token=<jwt>
```
Returns: Same as above + `likeCount` and `isLiked` fields

### 3. Toggle Like a Reel (Auth Required)
```
POST /api/v1/food/toggle-like/:foodId
Headers: Cookie: token=<jwt>
```
Returns: `{ success: true, isLiked: true/false }`

### 4. Get Restaurant Profile (Public/Optional Auth)
```
GET /api/v1/food/restaurant/:partnerId
Headers: Cookie: token=<jwt> (optional)
```
Returns: `{ restaurant, reels, reelCount }`

---

## 🎨 Design Features

### Colors
- **Primary Purple**: #667eea
- **Secondary Purple**: #764ba2
- **Gold Accent**: #fbbf24 (prices)
- **Red (Likes)**: #ef4444

### Animations
- ✨ Smooth hover effects (300ms)
- 📌 Cards lift on hover (translateY)
- ❤️ Heart animations on like
- 🎬 Video play button effects

### Responsive Breakpoints
- **Mobile**: < 768px (1-2 column grid)
- **Tablet**: 768px - 1024px (2-3 columns)
- **Desktop**: > 1024px (3-4 columns)

---

## 🧪 Testing Checklist

### Backend Testing
- [ ] `GET /api/v1/food/get-all` returns all reels
- [ ] `POST /api/v1/food/toggle-like/:foodId` works (with auth)
- [ ] Like count increments correctly
- [ ] Restaurant profile endpoint returns all reels
- [ ] Zomato/Swiggy URLs are included in profile

### Frontend Testing
- [ ] `/reels` page loads with grid layout
- [ ] Videos display correctly
- [ ] Heart button toggles like
- [ ] Like count updates in real-time
- [ ] "View Store" navigates to restaurant
- [ ] Restaurant profile shows all reels in grid
- [ ] Zomato/Swiggy links are clickable
- [ ] Mobile responsiveness works
- [ ] Loading states show properly
- [ ] Error handling works

### User Journey Testing
- [ ] User login → browse reels → like → view store
- [ ] View restaurant → see all reels → click delivery link
- [ ] Multiple likes on same reel increment properly

---

## 📱 Component Structure

```
App
├── ReelsFeed (Grid Layout)
│   ├── ReelCard (x multiple)
│   │   ├── Video Player
│   │   ├── Like Button
│   │   └── View Store Button
│   └── Loading/Error States
│
├── RestaurantProfile
│   ├── Restaurant Header
│   ├── Delivery Links (Zomato/Swiggy)
│   ├── Restaurant Details
│   └── Reels Grid
│       ├── Reel Thumbnail (x multiple)
│       └── Like Button
│
└── Home (Existing Vertical Scroll)
```

---

## 🐛 Troubleshooting

### Issue: Like button not working
**Solution**: Make sure user is logged in. Heart button redirects to login if not authenticated.

### Issue: Restaurant profile shows no reels
**Solution**: Check if restaurant has uploaded any food items. Use `/api/v1/food/get-all` to verify.

### Issue: Zomato/Swiggy links not showing
**Solution**: Restaurant owner needs to update their profile with those URLs in the database.

### Issue: Videos not playing
**Solution**: Check ImageKit configuration and that video URLs are valid.

### Issue: Like count not updating
**Solution**: Ensure JWT token is valid and included in cookies. Make sure user is authenticated.

---

## 💾 Database Queries

### Add Delivery URLs to Restaurant
```javascript
db.foodpartners.updateOne(
  { _id: ObjectId("64f3a2b1c5d7e9f0g1h2i3j4") },
  { $set: {
    zomatoUrl: "https://www.zomato.com/restaurants/my-restaurant",
    swiggtyUrl: "https://www.swiggy.com/restaurants/my-restaurant"
  }}
)
```

### Check All Likes
```javascript
db.likes.find({})
```

### Check Likes for Specific Food
```javascript
db.likes.find({ foodId: ObjectId("64f3a2b1c5d7e9f0g1h2i3j4") })
```

### Delete All Likes for Testing
```javascript
db.likes.deleteMany({})
```

---

## 🎓 File Locations

### Backend Files
- Models: `backend/src/models/`
  - like.model.js (NEW)
  - food.model.js (UPDATED)
  - foodPartner.model.js (UPDATED)
- Controllers: `backend/src/controllers/food.controller.js` (UPDATED)
- Routes: `backend/src/routes/food.routes.js` (UPDATED)
- Middleware: `backend/src/middlewares/auth.middleware.js` (UPDATED)

### Frontend Files
- Components: `frontend/src/general/`
  - ReelsFeed.jsx (NEW)
  - RestaurantProfile.jsx (NEW)
  - ReelCard.jsx (NEW)
  - Home.jsx (UPDATED)
- Routes: `frontend/src/routes/AppRoutes.jsx` (UPDATED)
- Styles: `frontend/src/styles/`
  - reels-feed.css (NEW)
  - restaurant-profile.css (NEW)
  - reels.css (UPDATED)

---

## 🚀 Next Steps

1. **Update Food Partner Profiles**
   - Add Zomato URLs
   - Add Swiggy URLs
   - Upload profile images

2. **Test All Flows**
   - Follow user journey testing
   - Check error states
   - Verify mobile responsiveness

3. **Deploy to Production**
   - Ensure all environment variables are set
   - Test with real data
   - Monitor performance

---

## 📞 Support

For issues or questions:
1. Check IMPLEMENTATION_GUIDE.md for detailed docs
2. Review console logs for errors
3. Test APIs with Postman/REST client
4. Check database connections

---

**Happy Coding! 🎉**

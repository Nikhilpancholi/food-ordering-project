# Authentication Flow Analysis - Food Ordering Project

**Date**: April 17, 2026  
**Status**: Critical Issues Identified

---

## EXECUTIVE SUMMARY

The authentication system has a **critical cookie transmission issue** preventing dashboard access after login. The root cause is an invalid SameSite cookie configuration that prevents browsers from sending credentials in cross-origin requests.

---

## ROOT CAUSE: Cookie SameSite Configuration Bug

### The Problem
```
Current: sameSite: 'none' with secure: false
Reality: Browsers REQUIRE secure: true when sameSite: 'none'
Result:  Cookie is NOT sent with requests → 401 Unauthorized
```

### Why This Breaks Authentication
1. Backend sets cookie with invalid parameters
2. Browser rejects the cookie (security policy)
3. Subsequent API calls don't include the token
4. Auth middleware receives no token → 401
5. Dashboard catches 401 → redirects to login
6. **Loop: User sees brief flash then redirected to login**

---

## DETAILED ISSUE ANALYSIS

### Issue 1: Backend Cookie Configuration (CRITICAL)

**File**: [backend/src/app.js](backend/src/app.js#L12-L15)  
**Lines**: 12-15

```javascript
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}));
```

**Status**: ✓ CORS credentials enabled correctly

---

**File**: [backend/src/controllers/auth.controller.js](backend/src/controllers/auth.controller.js#L234-L238)  
**Lines**: 234-238 (registerFoodPartner), 250-254 (loginFoodPartner)

```javascript
res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'none',      // ❌ PROBLEM
    secure: false,          // ❌ PROBLEM
    path: '/'
});
```

**Issues**:
- `sameSite: 'none'` with `secure: false` is invalid
- Browser rejects this cookie configuration
- Browsers ONLY accept `sameSite: 'none'` when `secure: true` (HTTPS)
- For localhost HTTP, should use `sameSite: 'Lax'` or `sameSite: 'Strict'`

**Affected Lines**:
- Line 237-240: registerFoodPartner response
- Line 250-253: loginFoodPartner response  
- Line 102-105: registerUser response
- Line 124-127: loginUser response
- Line 294-297: registerFoodPartner (cookie setting)

---

### Issue 2: Frontend Token Storage Mismatch

**File**: [frontend/src/pages/auth/FoodPartnerLogin.jsx](frontend/src/pages/auth/FoodPartnerLogin.jsx#L54-L56)  
**Lines**: 54-56

```javascript
// Store token if provided
if (response.data.token) {
    localStorage.setItem('authToken', response.data.token)
}
```

**Issues**:
- Backend does NOT send token in JSON response
- Token is ONLY in httpOnly cookie (correct security practice)
- `response.data.token` is always `undefined`
- This code is ineffective but not breaking (gracefully handles undefined)

**Current Response Structure** (from auth.controller.js line 242-250):
```javascript
// Backend sends:
{
    status: 'SUCCESS',
    data: {
        foodPartner: { id, name, email }  // No token here
    }
    // Token is in httpOnly cookie instead
}
```

**Expected Frontend Behavior**:
- Don't try to get token from response
- Rely on browser's automatic cookie transmission
- Use axiosInstance with `withCredentials: true` for all requests

---

### Issue 3: Axios Configuration (Correct Implementation)

**File**: [frontend/src/utils/axiosConfig.js](frontend/src/utils/axiosConfig.js)  
**Lines**: 1-15

```javascript
const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    withCredentials: true,  // ✓ CORRECT - sends cookies
    headers: {
        'Content-Type': 'application/json',
    },
})
```

**Status**: ✓ CORRECT  
- `withCredentials: true` will send cookies IF they're accepted by the browser
- Currently not working because browser rejects the malformed cookie

---

### Issue 4: Auth Middleware Cookie Reading (Correct)

**File**: [backend/src/middlewares/auth.middleware.js](backend/src/middlewares/auth.middleware.js#L6-L12)  
**Lines**: 6-12, 40-46

```javascript
// Food Partner Auth
const token = req.cookies.token;

if (!token) {
    return res.status(401).json({ 
        status: 'FAILED', 
        message: 'Unauthorized: No token provided'
    });
}
```

**Status**: ✓ CORRECT LOGIC  
**Current Problem**: No token in `req.cookies.token` because cookie wasn't sent

---

### Issue 5: Dashboard Authentication Check (Correct Logic)

**File**: [frontend/src/food-partner/FoodPartnerDashboard.jsx](frontend/src/food-partner/FoodPartnerDashboard.jsx#L20-L42)  
**Lines**: 20-42

```javascript
const initializeDashboard = async () => {
    try {
        // Check auth - localStorage stores partner data
        const partnerData = localStorage.getItem('partner')
        if (!partnerData) {
            navigate('/food-partner/login')
            return
        }
        
        await fetchPartnerData()  // This fails → 401 → redirect to login
    } catch (err) {
        // ...
    }
}
```

**Flow Issue**:
1. localStorage has `partner` data ✓ (stored from login response)
2. Calls `fetchPartnerData()` with axiosInstance
3. axiosInstance doesn't send cookie → 401
4. Catches 401 → redirects to login
5. **Result: Brief flash of dashboard, then redirect to login**

---

### Issue 6: API Calls with Invalid Credentials

**File**: [frontend/src/food-partner/FoodPartnerDashboard.jsx](frontend/src/food-partner/FoodPartnerDashboard.jsx#L43-L65)  
**Lines**: 43-65

```javascript
const [profileRes, reelsRes] = await Promise.all([
    axiosInstance.get('/api/v1/auth/foodpartner/profile'),   // ❌ 401
    axiosInstance.get('/api/v1/food/partner/my-reels')       // ❌ 401
])
```

**What Happens**:
- axiosInstance tries to send request with credentials
- Browser refuses to send malformed cookie
- No auth token in request
- Backend auth middleware returns 401
- Both requests fail
- Dashboard catches error and redirects to login

---

## COMPLETE AUTHENTICATION FLOW

### Current (Broken) Flow:

```
1. User logs in with email/password
   ↓
2. Backend receives: POST /api/v1/auth/foodpartner/login
   ↓
3. Backend creates JWT token
   ↓
4. Backend sets cookie:
   res.cookie('token', token, {
     httpOnly: true,
     sameSite: 'none',    ❌ Invalid without secure: true
     secure: false
   })
   ↓
5. Browser receives Set-Cookie header
   ↓
6. Browser REJECTS cookie (invalid SameSite configuration)
   ↓
7. Frontend receives response with partner data
   ↓
8. Frontend stores partner data in localStorage ✓
   ↓
9. Frontend navigates to /food-partner/dashboard ✓
   ↓
10. Dashboard fetches profile with axiosInstance
    ↓
11. axiosInstance tries to send cookie (withCredentials: true)
    ↓
12. Browser has NO COOKIE to send (rejected in step 6)
    ↓
13. Backend receives request without token
    ↓
14. Auth middleware returns 401
    ↓
15. Dashboard catches 401 → redirects to login
    ↓
❌ RESULT: Brief dashboard flash, redirect to login
```

### Expected (Fixed) Flow:

```
1. User logs in with email/password
   ↓
2. Backend receives: POST /api/v1/auth/foodpartner/login
   ↓
3. Backend creates JWT token
   ↓
4. Backend sets cookie:
   res.cookie('token', token, {
     httpOnly: true,
     sameSite: 'Lax',     ✓ Valid for localhost HTTP
     secure: false,
     path: '/'
   })
   ↓
5. Browser receives Set-Cookie header
   ↓
6. Browser ACCEPTS cookie ✓
   ↓
7. Frontend receives response with partner data
   ↓
8. Frontend stores partner data in localStorage ✓
   ↓
9. Frontend navigates to /food-partner/dashboard ✓
   ↓
10. Dashboard fetches profile with axiosInstance
    ↓
11. axiosInstance sends request with withCredentials: true
    ↓
12. Browser includes stored cookie ✓
    ↓
13. Backend receives request WITH token in cookie
    ↓
14. Auth middleware verifies token ✓
    ↓
15. Backend returns profile data ✓
    ↓
16. Dashboard displays with partner info ✓
    ↓
✓ RESULT: Dashboard loads and functions correctly
```

---

## ALL ISSUES FOUND WITH FIXES

### Issue #1: Invalid Cookie SameSite Configuration (CRITICAL)

**Impact**: Login completely broken, dashboard redirects to login

**Files to Fix**:
1. [backend/src/controllers/auth.controller.js](backend/src/controllers/auth.controller.js)
   - Line 237-240 (registerFoodPartner)
   - Line 250-253 (loginFoodPartner)
   - Line 102-105 (registerUser)
   - Line 124-127 (loginUser)

2. [backend/src/db/db.js](backend/src/db/db.js) (if cookies set elsewhere)

**Fix**:
```javascript
// Change from:
res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'none',
    secure: false,
    path: '/'
});

// Change to:
res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'Lax',        // For localhost HTTP
    secure: false,
    path: '/',
    maxAge: 22 * 60 * 60 * 1000  // Optional: 22 hours in milliseconds
});
```

---

### Issue #2: Frontend Attempting to Store Non-Existent Token

**Impact**: Minor, token not persisted but not critical (cookie handles it)

**File**: [frontend/src/pages/auth/FoodPartnerLogin.jsx](frontend/src/pages/auth/FoodPartnerLogin.jsx#L54-L56)

**Current Code**:
```javascript
if (response.data.token) {
    localStorage.setItem('authToken', response.data.token)
}
```

**Fix Option 1** (Remove unnecessary code):
```javascript
// Simply remove - token is in httpOnly cookie, not needed in localStorage
// Authentication happens automatically via browser cookies
```

**Fix Option 2** (Add token to backend response - if you want both):
```javascript
// Backend: Include token in response
res.status(200).json({
    status: 'SUCCESS',
    message: 'Food partner logged in successfully',
    token: token,  // Add this line
    data: {
        foodPartner: { id, name, email }
    }
});

// Frontend: Now can access it
if (response.data.token) {
    localStorage.setItem('authToken', response.data.token)
}
```

---

### Issue #3: Similar Token Issue in User Login

**Files**:
- [frontend/src/pages/auth/UserLogin.jsx](frontend/src/pages/auth/UserLogin.jsx) (likely same issue)
- [frontend/src/pages/auth/UserRegister.jsx](frontend/src/pages/auth/UserRegister.jsx) (likely same issue)

**Fix**: Apply same solution as FoodPartnerLogin

---

### Issue #4: Missing Response Data in getPartnerReels (Minor)

**File**: [frontend/src/food-partner/FoodPartnerDashboard.jsx](frontend/src/food-partner/FoodPartnerDashboard.jsx#L54)

**Line**: 54

```javascript
if (reelsRes.data.success) {  // Backend returns 'success': true
    setReels(reelsRes.data.data.reels)
}
```

**Current Backend Response** (from food.controller.js line 307-311):
```javascript
res.status(200).json({
    success: true,
    message: "Partner reels retrieved successfully",
    data: {
        reels: reelsWithLikes,
        count: reelsWithLikes.length
    }
});
```

**Status**: ✓ Already correct - frontend checks `success` field

---

## SUMMARY TABLE

| Issue | Severity | File | Lines | Status | Fix |
|-------|----------|------|-------|--------|-----|
| Invalid SameSite cookie | CRITICAL | auth.controller.js | Multiple | Must Fix | Change `sameSite: 'none'` to `sameSite: 'Lax'` |
| Token not in response JSON | LOW | auth.controller.js | Multiple | Cosmetic | Optional - add token to response body |
| Frontend token storage | LOW | FoodPartnerLogin.jsx | 54-56 | Works but unnecessary | Remove or backend adds token to response |
| Similar issues in UserLogin | LOW | UserLogin.jsx | Similar | Works | Review and apply same fix |
| Auth flow misunderstanding | MEDIUM | General | General | Documentation | Document that auth via cookies, not localStorage |

---

## REQUIRED FIXES (Priority Order)

### Priority 1: CRITICAL - Fix Cookie SameSite
**All files with `sameSite: 'none'` must change to `sameSite: 'Lax'`**

Files:
- backend/src/controllers/auth.controller.js (4 locations: registerUser, loginUser, registerFoodPartner, loginFoodPartner)

### Priority 2: HIGH - Verify Token isn't Assumed in Subsequent Requests
Ensure all components use axiosInstance (already done per existing fix_summary.md)

### Priority 3: MEDIUM - Add Token to Response (Optional)
For consistency, backend could include token in JSON response body

### Priority 4: LOW - Update Frontend Comments
Add comments explaining cookie-based authentication

---

## VERIFICATION STEPS

After applying fixes:

1. Start backend on port 3000
2. Start frontend on port 5173
3. Navigate to food partner login
4. Check Browser DevTools → Application → Cookies:
   - Should see `token` cookie with domain `.localhost` or similar
   - Should have `HttpOnly` flag
   - Should have `SameSite=Lax`
5. Login with valid credentials
6. Dashboard should load successfully
7. Verify API calls return data (not 401)

---

## FILES REQUIRING CHANGES

1. **[backend/src/controllers/auth.controller.js](backend/src/controllers/auth.controller.js)**
   - Lines: 102-105, 124-127, 237-240, 250-253
   - Change: `sameSite: 'none'` → `sameSite: 'Lax'`

2. **[frontend/src/pages/auth/FoodPartnerLogin.jsx](frontend/src/pages/auth/FoodPartnerLogin.jsx)**
   - Lines: 54-56
   - Change: Optional - remove token storage attempt (already in cookie)

3. **[frontend/src/pages/auth/UserLogin.jsx](frontend/src/pages/auth/UserLogin.jsx)**
   - Lines: Similar to FoodPartnerLogin
   - Change: Same as FoodPartnerLogin

4. **[frontend/src/pages/auth/UserRegister.jsx](frontend/src/pages/auth/UserRegister.jsx)**
   - Lines: Similar to FoodPartnerLogin
   - Change: Same as FoodPartnerLogin

5. **[frontend/src/pages/auth/FoodPartnerRegister.jsx](frontend/src/pages/auth/FoodPartnerRegister.jsx)**
   - Lines: Similar to FoodPartnerLogin
   - Change: Same as FoodPartnerLogin

---

## EXPECTED OUTCOME

After fixes:
- ✓ Login succeeds
- ✓ Cookie is sent with all subsequent requests
- ✓ Dashboard loads successfully
- ✓ Profile API calls return 200
- ✓ Reels API calls return reels data
- ✓ No more 401 Unauthorized errors
- ✓ No redirects back to login after successful auth

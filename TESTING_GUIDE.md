# Testing Guide - Food Partner Dashboard

## System Requirements
- Node.js 14+ 
- MongoDB 4.4+
- Ports available: 3000 (backend), 5176 (frontend)
- Browser: Chrome/Firefox/Safari/Edge (latest)

## Pre-Testing Setup

### 1. Ensure Backend is Running
```bash
cd c:\Users\DELL\OneDrive\Node_backend\food-ordering-project\backend
node server.js
```

✅ Expected Output:
```
Server running on port 3000
Connected to MongoDB
```

### 2. Ensure Frontend is Running
```bash
cd c:\Users\DELL\OneDrive\Node_backend\food-ordering-project\frontend
npm run dev
```

✅ Expected Output:
```
VITE v4.x.x ready in xxx ms
➜ Local: http://localhost:5176/
```

### 3. Clear Browser Cache (Optional)
- Press Ctrl+Shift+Delete
- Clear cookies and site data for localhost:5176
- Clear local storage (if needed)

---

## Test Suite 1: Food Partner Registration & Login

### Test 1.1: Register New Food Partner
**Steps:**
1. Navigate to `http://localhost:5176/food-partner/register`
2. Fill form:
   - Name: `"Pizza Palace"`
   - Contact Name: `"John Doe"`
   - Email: `"pizza@palace.com"`
   - Phone: `"9876543210"`
   - Address: `"123 Food Street, City"`
   - Password: `"TestPass123!"`
3. Click "Register"

**Expected Results:**
- ✅ Form validates all fields
- ✅ Blue "Registering..." button appears
- ✅ No JavaScript errors in console
- ✅ Redirects to `/food-partner/dashboard`
- ✅ Dashboard loads with empty stats

**Failure Points to Check:**
- ❌ Empty fields show validation errors
- ❌ Invalid email format shows error
- ❌ Password too short shows error
- ❌ Email already exists shows 409 error

### Test 1.2: Login with Credentials
**Steps:**
1. Navigate to `http://localhost:5176/food-partner/login`
2. Enter:
   - Email: `"pizza@palace.com"`
   - Password: `"TestPass123!"`
3. Click "Login"

**Expected Results:**
- ✅ Form validates
- ✅ JWT token stored in cookie
- ✅ Redirects to dashboard
- ✅ Dashboard displays partner info

### Test 1.3: Logout
**Steps:**
1. From dashboard, click "Logout" button
2. Should redirect to login page

**Expected Results:**
- ✅ JWT cookie cleared
- ✅ Navigates to login page
- ✅ Trying to access dashboard redirects to login

---

## Test Suite 2: Dashboard Overview Tab

### Test 2.1: Initial Empty State
**Steps:**
1. After login, check "📊 Overview" tab
2. Observe stats and reel list

**Expected Results:**
- ✅ Reel Count: 0
- ✅ Total Likes: 0
- ✅ Contact info displays
- ✅ Empty state message shown
- ✅ Delivery links section present (empty)

### Test 2.2: Stats Update After Reel Upload
**Steps:**
1. Create a reel (see Test 3.1)
2. Return to Overview tab
3. Refresh page

**Expected Results:**
- ✅ Reel Count: 1
- ✅ Top Reels section shows the uploaded reel
- ✅ Like count displays (initially 0)

### Test 2.3: Delivery Links Display
**Steps:**
1. Go to Settings tab and add Zomato/Swiggy URLs
2. Return to Overview tab

**Expected Results:**
- ✅ Zomato link clickable and red
- ✅ Swiggy link clickable and yellow
- ✅ Links open in new tab

---

## Test Suite 3: Reel Upload Tab

### Test 3.1: Successful Video Upload
**Steps:**
1. Click "📹 Upload Reel" tab
2. Fill form:
   - Name: `"Chocolate Cake"`
   - Description: `"Homemade dark chocolate cake with ganache"`
   - Price: `"249"`
3. Select a video file (MP4, max 50MB)
4. Observe video preview
5. Click "📹 Upload Reel"

**Expected Results:**
- ✅ Character count updates as typing
- ✅ Video preview displays (thumbnail)
- ✅ Upload button shows "Uploading..." state
- ✅ Success notification appears (green)
- ✅ Auto-scrolls to "My Reels" tab
- ✅ New reel appears in My Reels list

**API Call Verification (Open DevTools):**
- Method: `POST`
- URL: `http://localhost:3000/api/v1/food/create`
- Status: `201 Created`
- Response includes reel ID and video URL

### Test 3.2: File Validation - No Video Selected
**Steps:**
1. Fill form without selecting video
2. Click "📹 Upload Reel"

**Expected Results:**
- ✅ Validation error: "Please select a video"
- ✅ Form not submitted

### Test 3.3: File Validation - Invalid Type
**Steps:**
1. Select a `.txt` or `.pdf` file
2. Try to upload

**Expected Results:**
- ✅ Validation error: "Please select a valid video file"
- ✅ Upload button disabled

### Test 3.4: File Validation - Too Large
**Steps:**
1. Select video > 50MB
2. Try to upload

**Expected Results:**
- ✅ Validation error: "File size must be less than 50MB"
- ✅ Upload button disabled

### Test 3.5: Form Validation - Empty Fields
**Steps:**
1. Leave name blank, try to upload

**Expected Results:**
- ✅ Error: "Please enter reel name"

### Test 3.6: Form Validation - Character Limits
**Steps:**
1. Try to enter > 50 chars in name
2. Try to enter > 200 chars in description

**Expected Results:**
- ✅ Character count indicator shows red
- ✅ Input field stops accepting input

---

## Test Suite 4: My Reels Tab

### Test 4.1: View Reels Grid
**Steps:**
1. Upload 2-3 reels (see Test 3.1)
2. Click "🎬 My Reels" tab

**Expected Results:**
- ✅ All reels displayed in grid
- ✅ Each reel card shows:
  - Video thumbnail/preview
  - Dish name
  - Description truncated
  - Price with currency symbol
  - Like count

### Test 4.2: Edit Reel - Inline Edit
**Steps:**
1. In My Reels tab, click ✏️ on a reel card
2. Edit form appears inline
3. Change name to `"Updated Chocolate Cake"`
4. Click "📝 Save"

**Expected Results:**
- ✅ Form appears below reel
- ✅ Original values pre-filled
- ✅ Save button shows "Saving..." state
- ✅ Success notification appears
- ✅ Reel card updates immediately
- ✅ Edit form closes

**API Call Verification:**
- Method: `PUT`
- URL: `http://localhost:3000/api/v1/food/partner/update-reel/[reelId]`
- Status: `200 OK`

### Test 4.3: Edit Reel - Cancel
**Steps:**
1. Click ✏️ on reel
2. Start editing
3. Click "✖️ Cancel"

**Expected Results:**
- ✅ Edit form closes without changes
- ✅ Original reel card remains unchanged

### Test 4.4: Delete Reel - With Confirmation
**Steps:**
1. Click 🗑️ on a reel
2. Confirmation dialog appears
3. Click "Yes, Delete"

**Expected Results:**
- ✅ Confirmation dialog shows
- ✅ Delete button shows "Deleting..." state
- ✅ Success notification appears
- ✅ Reel card removed from grid
- ✅ My Reels count in Overview tab decreases

**API Call Verification:**
- Method: `DELETE`
- URL: `http://localhost:3000/api/v1/food/partner/delete-reel/[reelId]`
- Status: `200 OK`

### Test 4.5: Delete Reel - Cancel
**Steps:**
1. Click 🗑️ on reel
2. Click "Cancel"

**Expected Results:**
- ✅ Dialog closes
- ✅ Reel remains in grid

### Test 4.6: Empty State
**Steps:**
1. Delete all reels
2. Return to My Reels tab
3. Page refreshes

**Expected Results:**
- ✅ Empty state message: "No reels uploaded yet"
- ✅ Upload button visible

### Test 4.7: Real-time Like Count
**Steps:**
1. Open dashboard in another browser window (logged in as different user)
2. Like a reel in the second window
3. Check first window dashboard

**Expected Results:**
- ✅ Like count updates (may need page refresh)
- ✅ Stats in Overview tab update

---

## Test Suite 5: Profile Settings Tab

### Test 5.1: Personal Info Sub-Tab
**Steps:**
1. Click "⚙️ Settings" tab
2. On "Personal Info" sub-tab, fill:
   - Name: `"Updated Pizza Palace"`
   - Contact Name: `"Jane Doe"`
   - Phone: `"9876543211"`
   - Address: `"456 New Food Street"`
3. Click "💾 Save Changes"

**Expected Results:**
- ✅ Form validates (phone must be numeric)
- ✅ Save button shows "Saving..." state
- ✅ Success notification appears
- ✅ Details persist on page refresh

**API Call Verification:**
- Method: `PUT`
- URL: `http://localhost:3000/api/v1/auth/foodpartner/profile`
- Status: `200 OK`

### Test 5.2: Personal Info - Validation
**Steps:**
1. Leave "Name" field empty
2. Try to save

**Expected Results:**
- ✅ Validation error appears
- ✅ Form not submitted

### Test 5.3: Delivery Links Sub-Tab
**Steps:**
1. Click "Delivery Links" sub-tab
2. Enter:
   - Zomato URL: `"https://www.zomato.com/restaurants/pizza-palace"`
   - Swiggy URL: `"https://www.swiggy.com/restaurants/pizza-palace"`
3. Click "🔗 Update Links"

**Expected Results:**
- ✅ Both URLs are validated (must be HTTPS)
- ✅ Update button shows "Updating..." state
- ✅ Success notification appears
- ✅ Links persist on refresh

**API Call Verification:**
- Method: `PUT`
- URL: `http://localhost:3000/api/v1/auth/foodpartner/delivery-links`
- Status: `200 OK`

### Test 5.4: Delivery Links - Validation
**Steps:**
1. Leave both URLs empty
2. Try to update

**Expected Results:**
- ✅ Error: "Please enter at least one delivery link"

### Test 5.5: Delivery Links - Invalid URL
**Steps:**
1. Enter non-HTTPS URL: `"http://www.zomato.com/..."`
2. Try to update

**Expected Results:**
- ✅ Validation error: "URLs must start with https://"

### Test 5.6: Profile Image Sub-Tab
**Steps:**
1. Click "Profile Image" sub-tab
2. Click "Choose File" button
3. Select an image (JPG, PNG, or WebP, max 5MB)
4. Image preview appears
5. Click "📸 Upload Image"

**Expected Results:**
- ✅ Image preview displays (circular)
- ✅ Upload button shows "Uploading..." state
- ✅ Success notification appears
- ✅ Image persists on refresh
- ✅ Image appears in Overview section

**API Call Verification:**
- Method: `PUT`
- URL: `http://localhost:3000/api/v1/auth/foodpartner/profile-image`
- Status: `200 OK`
- Response includes imagekit URL

### Test 5.7: Profile Image - Validation
**Steps:**
1. Try to upload non-image file (e.g., `.txt`)
2. Try to upload image > 5MB

**Expected Results:**
- ✅ Validation errors for both scenarios
- ✅ Upload button disabled

---

## Test Suite 6: Complete User Journey

### Test 6.1: End-to-End Flow
**Steps:**
1. Register as new food partner
2. Verify redirect to dashboard
3. Check empty stats on Overview
4. Add delivery links via Settings
5. Upload first reel via Upload tab
6. Verify reel appears in My Reels
7. Verify stats updated on Overview
8. Upload profile image
9. Edit the reel name
10. Verify updated name in My Reels
11. Delete a reel
12. Verify count decreased

**Expected Results:**
- ✅ All operations succeed
- ✅ All notifications appear
- ✅ Data persists on refresh
- ✅ Stats calculated correctly
- ✅ No console errors

---

## Test Suite 7: Error Handling

### Test 7.1: Network Error Simulation
**Steps (DevTools):**
1. Open Dev Tools → Network tab
2. Check "Offline" option
3. Try to upload reel
4. Go back online
5. Retry

**Expected Results:**
- ✅ Appropriate error message displayed
- ✅ User can recover gracefully
- ✅ No data loss

### Test 7.2: Server Error (500)
**Steps:**
1. Stop backend server
2. Try any operation
3. Restart backend
4. Retry

**Expected Results:**
- ✅ Error notification appears
- ✅ User guided to retry
- ✅ Works after server restart

### Test 7.3: Unauthorized Access
**Steps:**
1. Clear cookies (DevTools → Application → Cookies)
2. Refresh dashboard page

**Expected Results:**
- ✅ Redirects to login page
- ✅ Token verification error handled

---

## Test Suite 8: Responsive Design

### Test 8.1: Mobile View (< 480px)
**Steps:**
1. Open dashboard
2. Press F12 → Toggle device toolbar
3. Set width to 375px (iPhone SE)
4. Test all tabs and features

**Expected Results:**
- ✅ Single column layout
- ✅ All buttons touch-friendly (44px min)
- ✅ No horizontal scroll
- ✅ All text readable
- ✅ Forms easy to fill

### Test 8.2: Tablet View (768px)
**Steps:**
1. Set device width to 768px (iPad)
2. Test all features

**Expected Results:**
- ✅ Two-column grids appear
- ✅ Layout optimized for tablet
- ✅ All content accessible

### Test 8.3: Desktop View (1440px)
**Steps:**
1. Set device width to 1440px
2. Test all features

**Expected Results:**
- ✅ Three-column or four-column grids
- ✅ Hover effects visible
- ✅ Professional layout

### Test 8.4: Orientation Change
**Steps:**
1. On mobile, rotate device from portrait to landscape
2. Test functionality

**Expected Results:**
- ✅ Layout adjusts
- ✅ All content still accessible
- ✅ No content cut off

---

## Test Suite 9: Cross-Browser Testing

### Browsers to Test
- Chrome (latest)
- Firefox (latest)
- Safari (if on Mac)
- Edge (latest)

**Test Steps:** For each browser:
1. Complete full flow (Test 6.1)
2. Check console for errors
3. Verify all features work
4. Test file upload

**Expected Results:**
- ✅ Works on all browsers
- ✅ No console errors
- ✅ UI renders correctly

---

## Test Suite 10: Performance Testing

### Test 10.1: Page Load Time
**Steps:**
1. Open DevTools → Performance tab
2. Record page load of dashboard
3. Stop recording

**Expected Results:**
- ✅ Initial load < 3 seconds
- ✅ First paint < 1 second
- ✅ Largest paint < 2.5 seconds

### Test 10.2: File Upload Performance
**Steps:**
1. Upload a 10MB video
2. Monitor upload progress in DevTools
3. Monitor Browser memory

**Expected Results:**
- ✅ Upload completes within 30 seconds (depends on network)
- ✅ No memory leaks
- ✅ Smooth progress feedback

### Test 10.3: API Response Time
**Steps (DevTools Network tab):**
1. Fetch profile: GET /auth/foodpartner/profile
2. Fetch my reels: GET /food/partner/my-reels
3. Create reel: POST /food/create

**Expected Results:**
- ✅ GET requests < 500ms
- ✅ POST requests < 2 seconds

---

## Debugging Tips

### Check Backend Logs
```bash
# Terminal 1 - Backend
node server.js
# Look for: "Connected to MongoDB" and request logs
```

### Check Frontend Logs
```bash
# DevTools Console (Press F12)
# Look for: Network requests, React errors, Validation messages
```

### Network Inspection
```
DevTools → Network Tab
- Check Status codes (200, 201, 400, 401, 500)
- Check Request headers (Authorization)
- Check Response body (errors, data)
```

### Database Check
```bash
# MongoDB should have:
# - foodpartners collection with your account
# - food collection with your reels
# - likes collection with likes
# Use MongoDB Compass or mongosh to inspect
```

### Cookie Verification
```
DevTools → Application → Cookies → http://localhost:5176
- Should have: jwt (or similar token cookie)
- Should be HTTP-only
- Should have Secure flag (if HTTPS)
```

---

## Test Results Template

```markdown
### Test Result - [Test Name]
**Date:** [Date]
**Browser:** [Chrome/Firefox/Safari/Edge]
**Screen Size:** [Mobile/Tablet/Desktop]
**Network:** [Online/Offline/Throttled]

**Result:** 
- [✅ PASS / ❌ FAIL]

**Details:**
- [What worked]
- [What failed]
- [Error messages if any]

**Screenshots:** [If needed]

**Follow-up:**
- [Any issues to fix]
```

---

## Success Criteria

All tests PASS when:
- ✅ All registration and login flows work
- ✅ All CRUD operations on reels succeed
- ✅ All profile updates succeed
- ✅ All validations work correctly
- ✅ File uploads successful
- ✅ Stats calculate correctly
- ✅ Error handling graceful
- ✅ Responsive on all devices
- ✅ No console errors
- ✅ No 500 errors on backend
- ✅ Response times acceptable
- ✅ Works on all browsers

---

## Known Issues & Workarounds

**Issue 1:** After file upload, reel doesn't immediately appear
- **Workaround:** Refresh page or return from settings tab

**Issue 2:** File upload very slow
- **Cause:** Large file or slow internet
- **Workaround:** Compress video before uploading

**Issue 3:** Page shows "Unauthorized" after login
- **Workaround:** Clear cookies and login again

---

## Support Contacts

For API issues: Check [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
For Feature questions: Check [DASHBOARD_GUIDE.md](DASHBOARD_GUIDE.md)
For Bugs: Check backend logs and `get_errors` tool

---

**Test Suite Version:** 1.0
**Last Updated:** [Current Date]
**Status:** Production Ready

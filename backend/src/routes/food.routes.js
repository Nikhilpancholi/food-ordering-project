const express = require('express');
const router = express.Router();
const  authMiddleware  = require('../middlewares/auth.middleware');
const { 
    createFood,
    getFoodItems,
    getFoodItemsWithLikes,
    toggleLike,
    getLikeCount,
    getRestaurantProfile,
    checkLikeStatus,
    getPartnerReels,
    deleteReel,
    updateReel
} = require('../controllers/food.controller');
const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage(),
})

// Middleware for optional authentication
const optionalAuth = async (req, res, next) => {
    const token = req.cookies.token;
    
    if (token) {
        try {
            const jwt = require('jsonwebtoken');
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const userModel = require('../models/user.model');
            const user = await userModel.findById(decoded.id);
            if (user) {
                req.userId = String(decoded.id);
                req.user = user;
            }
        } catch (error) {
            // Silently ignore auth errors, proceed as unauthenticated
        }
    }
    next();
};

// Create food item (protected - food partner only)
router.post('/create', authMiddleware.authFoodPartnerMiddleware, 
                       upload.single("video"), 
                       createFood);

// Get all food items (public)
router.get('/get-all', getFoodItems);

// Get all food items with like status (protected - user only)
router.get('/get-all-with-likes', authMiddleware.authUserMiddleware, getFoodItemsWithLikes);

// Get partner's reels (protected - food partner only)
router.get('/partner/my-reels', authMiddleware.authFoodPartnerMiddleware, getPartnerReels);

// Update reel details (protected - food partner only)
router.put('/partner/update-reel/:reelId', authMiddleware.authFoodPartnerMiddleware, updateReel);

// Delete a reel (protected - food partner only)
router.delete('/partner/delete-reel/:reelId', authMiddleware.authFoodPartnerMiddleware, deleteReel);

// Toggle like on a food item (protected - user only)
router.post('/toggle-like/:foodId', authMiddleware.authUserMiddleware, toggleLike);

// Get like count for a food item (public)
router.get('/like-count/:foodId', getLikeCount);

// Check if user has liked a food (protected - user only)
router.get('/check-like/:foodId', authMiddleware.authUserMiddleware, checkLikeStatus);

// Get restaurant profile with all reels (optional auth)
router.get('/restaurant/:partnerId', optionalAuth, getRestaurantProfile);

module.exports = router;
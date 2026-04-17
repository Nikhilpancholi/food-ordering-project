const express = require('express');
const { 
    registerUser, 
    loginUser, 
    logoutUser, 
    registerFoodPartner, 
    loginFoodPartner, 
    logoutFoodPartner,
    getPartnerProfile,
    updatePartnerProfile,
    updateDeliveryLinks,
    updateProfileImage
} = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const multer = require('multer');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// User routes
router.post('/user/register', registerUser);
router.post('/user/login', loginUser);
router.get('/user/logout', logoutUser);

// Food partner routes
router.post('/foodpartner/register', registerFoodPartner);
router.post('/foodpartner/login', loginFoodPartner);
router.get('/foodpartner/logout', logoutFoodPartner);

// Food partner profile routes (protected)
router.get('/foodpartner/profile', authMiddleware.authFoodPartnerMiddleware, getPartnerProfile);
router.put('/foodpartner/profile', authMiddleware.authFoodPartnerMiddleware, updatePartnerProfile);
router.put('/foodpartner/delivery-links', authMiddleware.authFoodPartnerMiddleware, updateDeliveryLinks);
router.put('/foodpartner/profile-image', authMiddleware.authFoodPartnerMiddleware, upload.single('profileImage'), updateProfileImage);

module.exports = router;
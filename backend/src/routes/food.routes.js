const express = require('express');
const router = express.Router();
const  authMiddleware  = require('../middlewares/auth.middleware');
const { createFood , getFoodItems} = require('../controllers/food.controller');
const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage(),
})

router.post('/create', authMiddleware.authFoodPartnerMiddleware, 
                       upload.single("video"), 
                       createFood);

router.get('/get-all', authMiddleware.authUserMiddleware, getFoodItems);

module.exports = router;
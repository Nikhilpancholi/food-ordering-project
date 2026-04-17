const foodModel = require('../models/food.model');
const likeModel = require('../models/like.model');
const foodPartnerModel = require('../models/foodPartner.model');
const storageService = require('../services/storage.service');
const { v4 : uuid } = require("uuid")

// Create a new food item (reel)
async function createFood(req, res) {
    try {
        const fileUploadResult = await storageService.uploadFile(req.file.buffer, uuid());

        const foodItem = await foodModel.create({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            video: fileUploadResult.url,
            foodPartner: req.foodPartner._id
        });

        res.status(200).json({
            success: true,
            message: "Food item created successfully",
            data: foodItem
        });
    } catch (error) {
        console.error('Error creating food:', error);
        res.status(500).json({
            success: false,
            message: "Error creating food item",
            error: error.message
        });
    }
}

// Get all food items with like counts
async function getFoodItems(req, res) {
    try {
        const foodItems = await foodModel.find()
            .populate('foodPartner', '_id name profileImage')
            .sort({ createdAt: -1 });

        // Get like counts and format response
        const foodItemsWithLikes = await Promise.all(
            foodItems.map(async (food) => {
                const likeCount = await likeModel.countDocuments({ foodId: food._id });
                const foodObj = food.toObject();
                
                // Ensure foodPartner._id is a string
                if (foodObj.foodPartner && foodObj.foodPartner._id) {
                    foodObj.foodPartner._id = foodObj.foodPartner._id.toString();
                }
                
                return {
                    ...foodObj,
                    likeCount,
                    isLiked: false
                };
            })
        );

        res.status(200).json({
            success: true,
            message: "Food items retrieved successfully",
            data: foodItemsWithLikes
        });
    } catch (error) {
        console.error('Error fetching food items:', error);
        res.status(500).json({
            success: false,
            message: "Error fetching food items",
            error: error.message
        });
    }
}

// Get food items with like status for a specific user
async function getFoodItemsWithLikes(req, res) {
    try {
        const userId = req.userId || String(req.user._id);
        
        const foodItems = await foodModel.find()
            .populate('foodPartner', '_id name profileImage')
            .sort({ createdAt: -1 });

        const foodItemsWithLikes = await Promise.all(
            foodItems.map(async (food) => {
                const likeCount = await likeModel.countDocuments({ foodId: food._id });
                const isLiked = await likeModel.findOne({ 
                    userId, 
                    foodId: food._id 
                });
                
                const foodObj = food.toObject();
                
                // Ensure foodPartner._id is a string
                if (foodObj.foodPartner && foodObj.foodPartner._id) {
                    foodObj.foodPartner._id = foodObj.foodPartner._id.toString();
                }

                return {
                    ...foodObj,
                    likeCount,
                    isLiked: !!isLiked
                };
            })
        );

        res.status(200).json({
            success: true,
            message: "Food items retrieved successfully",
            data: foodItemsWithLikes
        });
    } catch (error) {
        console.error('Error fetching food items with likes:', error);
        res.status(500).json({
            success: false,
            message: "Error fetching food items",
            error: error.message
        });
    }
}

// Toggle like on a food item
async function toggleLike(req, res) {
    try {
        const userId = req.userId || String(req.user._id);
        const { foodId } = req.params;

        // Check if food exists
        const food = await foodModel.findById(foodId);
        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        // Check if like already exists
        const existingLike = await likeModel.findOne({ userId, foodId });

        if (existingLike) {
            // Unlike
            await likeModel.deleteOne({ userId, foodId });
            res.status(200).json({
                success: true,
                message: "Food unliked successfully",
                isLiked: false
            });
        } else {
            // Like
            await likeModel.create({ userId, foodId });
            res.status(200).json({
                success: true,
                message: "Food liked successfully",
                isLiked: true
            });
        }
    } catch (error) {
        console.error('Error toggling like:', error);
        res.status(500).json({
            success: false,
            message: "Error toggling like",
            error: error.message
        });
    }
}

// Get like count for a specific food
async function getLikeCount(req, res) {
    try {
        const { foodId } = req.params;

        const likeCount = await likeModel.countDocuments({ foodId });

        res.status(200).json({
            success: true,
            message: "Like count retrieved successfully",
            data: { likeCount }
        });
    } catch (error) {
        console.error('Error getting like count:', error);
        res.status(500).json({
            success: false,
            message: "Error getting like count",
            error: error.message
        });
    }
}

// Get restaurant profile with all reels
async function getRestaurantProfile(req, res) {
    try {
        const mongoose = require('mongoose');
        const { partnerId } = req.params;
        
        // Validate partnerId is a valid ObjectId
        if (!mongoose.Types.ObjectId.isValid(partnerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid restaurant ID"
            });
        }
        
        const userId = req.userId || (req.user?._id ? String(req.user._id) : null);

        // Get restaurant/food partner details
        const restaurant = await foodPartnerModel.findById(partnerId)
            .select('-password');

        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
        }

        // Get all reels of this restaurant
        const reels = await foodModel.find({ foodPartner: partnerId })
            .sort({ createdAt: -1 });

        // Add like counts and like status for each reel
        const reelsWithLikes = await Promise.all(
            reels.map(async (reel) => {
                const likeCount = await likeModel.countDocuments({ foodId: reel._id });
                let isLiked = false;

                if (userId) {
                    const like = await likeModel.findOne({ userId, foodId: reel._id });
                    isLiked = !!like;
                }

                return {
                    ...reel.toObject(),
                    likeCount,
                    isLiked
                };
            })
        );

        res.status(200).json({
            success: true,
            message: "Restaurant profile retrieved successfully",
            data: {
                restaurant,
                reels: reelsWithLikes,
                reelCount: reelsWithLikes.length
            }
        });
    } catch (error) {
        console.error('Error fetching restaurant profile:', error);
        res.status(500).json({
            success: false,
            message: "Error fetching restaurant profile",
            error: error.message
        });
    }
}

// Check if user has liked a specific food
async function checkLikeStatus(req, res) {
    try {
        const userId = req.userId || String(req.user._id);
        const { foodId } = req.params;

        const isLiked = await likeModel.findOne({ userId, foodId });

        res.status(200).json({
            success: true,
            message: "Like status retrieved successfully",
            data: { isLiked: !!isLiked }
        });
    } catch (error) {
        console.error('Error checking like status:', error);
        res.status(500).json({
            success: false,
            message: "Error checking like status",
            error: error.message
        });
    }
}

// Get partner's reels (my reels)
async function getPartnerReels(req, res) {
    try {
        const partnerId = req.foodPartner._id;

        const reels = await foodModel.find({ foodPartner: partnerId })
            .sort({ createdAt: -1 });

        // Add like counts for each reel
        const reelsWithLikes = await Promise.all(
            reels.map(async (reel) => {
                const likeCount = await likeModel.countDocuments({ foodId: reel._id });

                return {
                    ...reel.toObject(),
                    likeCount
                };
            })
        );

        res.status(200).json({
            success: true,
            message: "Partner reels retrieved successfully",
            data: {
                reels: reelsWithLikes,
                count: reelsWithLikes.length
            }
        });
    } catch (error) {
        console.error('Error fetching partner reels:', error);
        res.status(500).json({
            success: false,
            message: "Error fetching partner reels",
            error: error.message
        });
    }
}

// Delete a reel
async function deleteReel(req, res) {
    try {
        const partnerId = req.foodPartner._id;
        const { reelId } = req.params;

        // Check if reel exists and belongs to the partner
        const reel = await foodModel.findById(reelId);

        if (!reel) {
            return res.status(404).json({
                success: false,
                message: "Reel not found"
            });
        }

        if (reel.foodPartner.toString() !== partnerId.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own reels"
            });
        }

        // Delete all likes associated with this reel
        await likeModel.deleteMany({ foodId: reelId });

        // Delete the reel
        await foodModel.findByIdAndDelete(reelId);

        res.status(200).json({
            success: true,
            message: "Reel deleted successfully"
        });
    } catch (error) {
        console.error('Error deleting reel:', error);
        res.status(500).json({
            success: false,
            message: "Error deleting reel",
            error: error.message
        });
    }
}

// Update reel details
async function updateReel(req, res) {
    try {
        const partnerId = req.foodPartner._id;
        const { reelId } = req.params;
        const { name, description, price } = req.body;

        // Validation
        if (!name || !description || !price) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Check if reel exists and belongs to the partner
        const reel = await foodModel.findById(reelId);

        if (!reel) {
            return res.status(404).json({
                success: false,
                message: "Reel not found"
            });
        }

        if (reel.foodPartner.toString() !== partnerId.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only edit your own reels"
            });
        }

        // Update reel
        const updatedReel = await foodModel.findByIdAndUpdate(
            reelId,
            { name, description, price },
            { new: true }
        );

        res.status(200).json({
            success: true,
            message: "Reel updated successfully",
            data: updatedReel
        });
    } catch (error) {
        console.error('Error updating reel:', error);
        res.status(500).json({
            success: false,
            message: "Error updating reel",
            error: error.message
        });
    }
}

module.exports = { 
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
};
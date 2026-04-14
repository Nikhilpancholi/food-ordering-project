const foodModel = require('../models/food.model');
const storageService = require('../services/storage.service');
const { v4 : uuid } = require("uuid")

async function createFood(req, res) {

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
}

async function getFoodItems(req, res) {
    const foodItems = await foodModel.find();
    res.status(200).json({
        success: true,
        message: "Food items retrieved successfully",
        data: foodItems
    });
}

module.exports = { createFood , getFoodItems};
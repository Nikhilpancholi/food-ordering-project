const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    foodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'food',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Create a unique index to ensure a user can only like a food once
likeSchema.index({ userId: 1, foodId: 1 }, { unique: true });

const likeModel = mongoose.model('like', likeSchema);

module.exports = likeModel;

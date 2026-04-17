const foodPartnerModel = require('../models/foodPartner.model');
const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');

async function authFoodPartnerMiddleware(req, res, next) {

    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ 
            status: 'FAILED', 
            message: 'Unauthorized: No token provided'
        });
    }   

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const foodPartner = await foodPartnerModel.findById(decoded.id);

        if (!foodPartner) {
            return res.status(401).json({ 
                status: 'FAILED', 
                message: 'Unauthorized: Food partner not found'
            });
        }

        req.foodPartner = foodPartner;
        next();

    }catch (error) {
        return res.status(401).json({ 
            status: 'FAILED', 
            message: 'Unauthorized: Invalid token'
        });
    }
}

async function authUserMiddleware(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ 
            status: 'FAILED', 
            message: 'Unauthorized: No token provided'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id);

        if (!user) {
            return res.status(401).json({ 
                status: 'FAILED', 
                message: 'Unauthorized: User not found'
            });
        }

        req.user = user;
        req.userId = String(decoded.id);
        next();
    } catch (error) {
        return res.status(401).json({ 
            status: 'FAILED',
            message: 'Unauthorized: Invalid token'
        });
    }   
}
module.exports = { authFoodPartnerMiddleware, authUserMiddleware };
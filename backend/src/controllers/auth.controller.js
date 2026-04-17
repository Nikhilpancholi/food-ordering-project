const userModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const foodPartnerModel = require('../models/foodPartner.model');

// ****************************** User Authentication Controllers ******************************

// user registration
async function registerUser(req, res) {

    const { fullName, email, password } = req.body;

    // Check if the user already exists
    const isUserAlreadyExists = await userModel.findOne({email});

    // If user already exists, return an error response
    if (isUserAlreadyExists) {
        return res.status(400).json({ 
            status: 'FAILED', 
            message: 'User already exists' 
        });
    }

    // Hash the password before saving it to the database
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new user in the database with the hashed password
    const user = await userModel.create({
        fullName,
        email,
        password: hashedPassword,
    });

    // Generate a JWT token for the newly registered user
    const token = jwt.sign(
        { userId: user._id }, 
        process.env.JWT_SECRET, 
        { expiresIn: '22h' }
    );

    // Set the token in a cookie
    res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'Lax',
        path: '/'
    })

    // Return a success response with the user details and token
    res.status(201).json({
        status: 'SUCCESS',
        message: 'User registered successfully',
        data: {
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
            },
        },
    });
}

// user login
async function loginUser(req, res) {

    // Extract email and password from the request body
    const { email, password } = req.body;

    // Find the user in the database by email
    const user = await userModel.findOne({
        email
    });

    // If user is not found, return an error response
    if (!user) {
        return res.status(400).json({
            status: 'FAILED',
            message: 'Invalid email or password'
        });
    }

    // Compare the provided password with the hashed password stored in the database
    const isPasswordValid = await bcrypt.compare(password, user.password);

    // If the password is invalid, return an error response
    if (!isPasswordValid) {
        return res.status(400).json({
            status: 'FAILED',
            message: 'Invalid email or password'
        });
    }

    // Generate a JWT token for the authenticated user
    const token = jwt.sign(
        {id: user._id},
        process.env.JWT_SECRET,
        {expiresIn: '22h'}
    );

    // Set the token in a cookie
    res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'Lax',
        path: '/'
    });

    // Return a success response with the user details and token
    res.status(200).json({
        status: 'SUCCESS',
        message: 'User logged in successfully',
        data: {
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
            },
        },
    });
}

// user logout
async function logoutUser(req, res) {
    // Clear the token cookie to log the user out
    res.clearCookie('token');

    // Return a success response indicating the user has been logged out
    res.status(200).json({
        status: 'SUCCESS',
        message: 'User logged out successfully',
    });
}



// ********************************** FOOD PARTNER AUTHENTICATION CONTROLLERS **********************************

// food partner registration
async function registerFoodPartner(req, res) {

    // Extract name, email, and password from the request body
    const { name, email, password, phone, address, contactName } = req.body;

    // Check if a food partner with the provided email already exists in the database
    const isAccountAlreadyExist = await foodPartnerModel.findOne({
        email
    })

    // If a food partner with the provided email already exists, return an error response
    if (isAccountAlreadyExist) {
        return res.status(400).json({
            status: 'FAILED',
            message: 'Food partner with this email already exists'
        });
    }

    // Hash the password before saving it to the database
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create a new food partner in the database with the hashed password
    const foodPartner = await foodPartnerModel.create({
        name,
        email,
        password: hashedPassword,
        phone,
        address,
        contactName
    });

    // Generate a JWT token
    const token = jwt.sign(
        { id : foodPartner._id },
        process.env.JWT_SECRET,
        { expiresIn: '22h' }
    )

    res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'Lax',
        path: '/'
    });

    // Return a success response with the food partner details and token
    res.status(201).json({
        status: 'SUCCESS',
        message: 'Food partner registered successfully',
        data: {
            foodPartner: {
                id: foodPartner._id,
                name: foodPartner.name,
                email: foodPartner.email,
                contactName: foodPartner.contactName,
                phone: foodPartner.phone,
                address: foodPartner.address,
            },
        },
    });
}

// food partner login
async function loginFoodPartner(req, res) {
    // Extract email and password from the request body
    const {email, password} = req.body;

    // Find the food partner in the database by email
    const foodpartner = await foodPartnerModel.findOne({
        email
    });

    // If food partner is not found, return an error response
    if (!foodpartner) {
        return res.status(400).json({
            status: 'FAILED',
            message: 'Invalid email or password'
        });
    }

    const isPasswordValid = await bcrypt.compare(password, foodpartner.password);

    // If the password is invalid, return an error response
    if (!isPasswordValid) {
        return res.status(400).json({
            status: 'FAILED',
            message: 'Invalid email or password'
        });
    }

    const token = jwt.sign(
        {id: foodpartner._id},
        process.env.JWT_SECRET,
        {expiresIn: '22h'}
    );

    res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'Lax',
        path: '/'
    });

    // Return a success response with the food partner details and token
    res.status(200).json({
        status: 'SUCCESS',
        message: 'Food partner logged in successfully',
        data: {
            foodPartner: {
                id: foodpartner._id,
                name: foodpartner.name,
                email: foodpartner.email,
            },
        },
    });
}

// food partner logout
async function logoutFoodPartner(req, res) {
    // Clear the token cookie to log the food partner out
    res.clearCookie('token');

    // Return a success response indicating the food partner has been logged out
    res.status(200).json({
        status: 'SUCCESS',
        message: 'Food partner logged out successfully',
    });
}

// Get food partner profile
async function getPartnerProfile(req, res) {
    try {
        const partnerId = req.foodPartner._id;
        
        const partner = await foodPartnerModel.findById(partnerId)
            .select('-password');

        if (!partner) {
            return res.status(404).json({
                status: 'FAILED',
                message: 'Partner not found'
            });
        }

        const foodModel = require('../models/food.model');
        const likeModel = require('../models/like.model');
        
        // Get stats
        const reelCount = await foodModel.countDocuments({ foodPartner: partnerId });
        const reels = await foodModel.find({ foodPartner: partnerId });
        
        let totalLikes = 0;
        for (const reel of reels) {
            const likeCount = await likeModel.countDocuments({ foodId: reel._id });
            totalLikes += likeCount;
        }

        res.status(200).json({
            status: 'SUCCESS',
            message: 'Partner profile retrieved successfully',
            data: {
                partner,
                stats: {
                    reelCount,
                    totalLikes
                }
            }
        });
    } catch (error) {
        console.error('Error fetching partner profile:', error);
        res.status(500).json({
            status: 'FAILED',
            message: 'Error fetching partner profile',
            error: error.message
        });
    }
}

// Update food partner profile
async function updatePartnerProfile(req, res) {
    try {
        const partnerId = req.foodPartner._id;
        const { name, contactName, phone, address } = req.body;

        // Validation
        if (!name || !contactName || !phone || !address) {
            return res.status(400).json({
                status: 'FAILED',
                message: 'All fields are required'
            });
        }

        const partner = await foodPartnerModel.findByIdAndUpdate(
            partnerId,
            { name, contactName, phone, address },
            { new: true }
        ).select('-password');

        res.status(200).json({
            status: 'SUCCESS',
            message: 'Profile updated successfully',
            data: partner
        });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({
            status: 'FAILED',
            message: 'Error updating profile',
            error: error.message
        });
    }
}

// Update delivery links (Zomato, Swiggy)
async function updateDeliveryLinks(req, res) {
    try {
        const partnerId = req.foodPartner._id;
        const { zomatoUrl, swiggtyUrl } = req.body;

        // Validation - at least one link should be provided
        if (!zomatoUrl && !swiggtyUrl) {
            return res.status(400).json({
                status: 'FAILED',
                message: 'At least one delivery link is required'
            });
        }

        // Validate URLs
        if (zomatoUrl && !zomatoUrl.startsWith('http')) {
            return res.status(400).json({
                status: 'FAILED',
                message: 'Invalid Zomato URL'
            });
        }

        if (swiggtyUrl && !swiggtyUrl.startsWith('http')) {
            return res.status(400).json({
                status: 'FAILED',
                message: 'Invalid Swiggy URL'
            });
        }

        const partner = await foodPartnerModel.findByIdAndUpdate(
            partnerId,
            { 
                zomatoUrl: zomatoUrl || undefined,
                swiggtyUrl: swiggtyUrl || undefined
            },
            { new: true }
        ).select('-password');

        res.status(200).json({
            status: 'SUCCESS',
            message: 'Delivery links updated successfully',
            data: partner
        });
    } catch (error) {
        console.error('Error updating delivery links:', error);
        res.status(500).json({
            status: 'FAILED',
            message: 'Error updating delivery links',
            error: error.message
        });
    }
}

// Update profile image
async function updateProfileImage(req, res) {
    try {
        const partnerId = req.foodPartner._id;
        const storageService = require('../services/storage.service');
        const { v4: uuid } = require('uuid');

        if (!req.file) {
            return res.status(400).json({
                status: 'FAILED',
                message: 'No image provided'
            });
        }

        const fileUploadResult = await storageService.uploadFile(req.file.buffer, uuid());

        const partner = await foodPartnerModel.findByIdAndUpdate(
            partnerId,
            { profileImage: fileUploadResult.url },
            { new: true }
        ).select('-password');

        res.status(200).json({
            status: 'SUCCESS',
            message: 'Profile image updated successfully',
            data: partner
        });
    } catch (error) {
        console.error('Error updating profile image:', error);
        res.status(500).json({
            status: 'FAILED',
            message: 'Error updating profile image',
            error: error.message
        });
    }
}

module.exports = { 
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
};
const express = require('express');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth.routes');
const foodRoutes = require('./routes/food.routes');
const cors = require('cors');



const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: '*', // Allow all origins for development; restrict in productio
}));



app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'shri radhe' });
})

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/food', foodRoutes);

module.exports = app;
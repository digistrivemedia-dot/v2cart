const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const fileUpload = require('express-fileupload');
const errorMiddleware = require('./middlewares/error');

const app = express();

const path = require('path');
// configver
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config({ path: path.join(__dirname, 'config/config.env') });
}

// CORS Configuration
const cors = require('cors');

// CORS Configuration - Allow all origins for now (can be restricted later)
// Uncomment and update the whitelist if you want to restrict specific domains
/*
const whitelist = [
    'http://localhost:3000',
    'http://localhost:3001',
    'https://mvc-ecom-fe.vercel.app',
    'https://mvc-ecom-fe-*.vercel.app' // Allow all preview deployments
];
*/

app.use(cors({
    origin: true, // Allow all origins
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    exposedHeaders: ['Set-Cookie'],
    maxAge: 86400 // 24 hours
}));

app.use(express.json({
    limit: '50mb',
    // Kept for the RazorpayX payout webhook, whose HMAC is computed over the
    // exact bytes sent — re-serialising the parsed object would reorder keys
    // and the signature would never match.
    verify: (req, res, buf) => { req.rawBody = buf.toString('utf8'); },
}));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser());
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(fileUpload());

// Serve local uploads under /api/v1/uploads/ so Nginx's existing /api/v1 proxy block handles it
// (no Nginx changes needed — Nginx already forwards /api/v1/* to this Express server)
const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(__dirname, 'uploads');
app.use('/api/v1/uploads', express.static(UPLOADS_DIR));

const user = require('./routes/userRoute');
const product = require('./routes/productRoute');
const order = require('./routes/orderRoute');
const payment = require('./routes/paymentRoute');
const coupon = require('./routes/couponRoute');
const category = require('./routes/categoryRoute');
const blog = require('./routes/blogRoute');
const razorpay = require('./routes/razorpayRoute');
const slider = require('./routes/sliderRoute');
const investment = require('./routes/investmentRoute');
const vendor = require('./routes/vendorRoute');
const report = require('./routes/reportRoute');
const settings = require('./routes/settingsRoute');
const cart = require('./routes/cartRoute');
const wishlist = require('./routes/wishlistRoute');
const wallet = require('./routes/walletRoute');
const withdrawal = require('./routes/withdrawalRoute');
const settlement = require('./routes/settlementRoute');
const orderRequest = require('./routes/orderRequestRoute');

app.use('/api/v1', user);
app.use('/api/v1', product);
app.use('/api/v1', order);
app.use('/api/v1', payment);
app.use('/api/v1', coupon);
app.use('/api/v1', category);
app.use('/api/v1', blog);
app.use('/api/v1', razorpay);
app.use('/api/v1', slider);
app.use('/api/v1', investment);
app.use('/api/v1', vendor);
app.use('/api/v1', report);
app.use('/api/v1', settings);
app.use('/api/v1', cart);
app.use('/api/v1', wishlist);
app.use('/api/v1', wallet);
app.use('/api/v1', withdrawal);
app.use('/api/v1', settlement);
app.use('/api/v1', orderRequest);

// error middleware
app.use(errorMiddleware);

module.exports = app;
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../config/config.env') });

const User = require('../models/userModel');

async function createAdmin() {
    await mongoose.connect(process.env.MONGO_URI);

    const existing = await User.findOne({ email: 'clickcart131@gmail.com' });
    if (existing) {
        existing.role = 'admin';
        await existing.save();
        console.log('User already exists — role updated to admin.');
        process.exit(0);
    }

    const password = await bcrypt.hash('Clickcart@123', 10);
    await User.create({
        name: 'Admin',
        email: 'clickcart131@gmail.com',
        password,
        role: 'admin',
        gender: 'male',
        loginAttempts: 0,
        lockUntil: null,
        cart: [],
        wishlist: [],
        addresses: [],
        recentlyViewed: [],
    });

    console.log('Admin created successfully.');
    process.exit(0);
}

createAdmin().catch(err => { console.error(err); process.exit(1); });

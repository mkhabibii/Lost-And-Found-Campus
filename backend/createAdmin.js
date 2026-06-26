const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');

// Admin credentials
const ADMIN_EMAIL = 'superadmin@campus.ac.id';
const ADMIN_PASSWORD = 'SuperAdmin2026!'; 
const ADMIN_NAME = 'Super Admin';
const ADMIN_WHATSAPP = '081234567890';

async function createAdminAccount() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });

        if (existingAdmin) {
            console.log('Admin account already exists!');
            console.log('Email:', ADMIN_EMAIL);
            console.log('Password:', ADMIN_PASSWORD);

            // Update to admin role if not already
            if (existingAdmin.role !== 'admin') {
                existingAdmin.role = 'admin';
                existingAdmin.status = 'active';
                await existingAdmin.save();
                console.log('Updated existing user to admin role');
            }

            mongoose.connection.close();
            return;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, salt);

        // Create admin user
        const admin = new User({
            name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            password: hashedPassword,
            whatsapp: ADMIN_WHATSAPP,
            role: 'admin',
            status: 'active',
            isVerified: true,
        });

        await admin.save();

        console.log('Admin account created successfully!');
        console.log('');
        console.log('=================================');
        console.log('Email:', ADMIN_EMAIL);
        console.log('Password:', ADMIN_PASSWORD);
        console.log('=================================');
        console.log('');
        console.log('You can now login to admin dashboard at:');
        console.log('http://localhost:5173/login');

        mongoose.connection.close();
    } catch (error) {
        console.error('Error creating admin account:', error);
        mongoose.connection.close();
        process.exit(1);
    }
}

createAdminAccount();

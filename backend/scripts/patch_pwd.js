import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import User from './models/User.js';

async function patch() {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/E-Learning-System');
    let user = await User.findOne({ email: 'mm@gmail.com' });
    if (!user) {
        // Create if doesn't exist
        user = new User({
            fullName: 'Test Student',
            email: 'mm@gmail.com',
            role: 'student',
            isVerified: true
        });
    }
    user.password = 'Password123!';
    user.isVerified = true;
    await user.save();
    console.log('Successfully set password for mm@gmail.com to Password123!');
    process.exit(0);
}

patch().catch(err => {
    console.error(err);
    process.exit(1);
});

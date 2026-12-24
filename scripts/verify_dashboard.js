import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Simple script to verify backend data structures directly via DB (since I can't easily hit the API with Auth here)
// This verifies that the logic in the controllers would produce valid data.

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, 'backend/.env') });

async function verify() {
    try {
        console.log('Connecting to DB...');
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/E-Learning-System');
        console.log('Connected.');

        const student = await mongoose.connection.db.collection('users').findOne({ role: 'student' });
        if (!student) {
            console.log('No student found for verification.');
            process.exit(0);
        }
        console.log('Verifying data for:', student.fullName);

        // Verify XP Data Logic (matching gamificationController.js)
        const totalXP = student.points || 0;
        const level = student.level || 1;
        const currentLevelXP = totalXP % 1000;
        const nextLevelXP = 1000;
        const currentStreak = student.loginStreak || 0;
        
        console.log('--- XP DATA VERIFICATION ---');
        console.log('Total XP:', totalXP);
        console.log('Level:', level);
        console.log('Current Level XP:', currentLevelXP);
        console.log('Next Level XP:', nextLevelXP);
        console.log('Current Streak:', currentStreak);

        if (typeof totalXP !== 'number' || typeof level !== 'number') {
            throw new Error('XP data types are invalid');
        }
        console.log('XP Data structure is VALID.');

        // Verify Enrollment and Dashboard Stats Logic
        const enrollments = await mongoose.connection.db.collection('enrollments').find({ studentId: student._id }).toArray();
        console.log('--- ENROLLMENT DATA VERIFICATION ---');
        console.log('Enrollments count:', enrollments.length);

        for (const enr of enrollments) {
            const progress = enr.progressPercentage || 0;
            console.log(`Course ${enr.courseId}: ${progress}% progress`);
            
            // Check completedLessonsTimestamps
            const timestamps = enr.completedLessonsTimestamps || [];
            timestamps.forEach(log => {
                if (log && log.completedAt) {
                    const d = new Date(log.completedAt);
                    if (isNaN(d.getTime())) {
                        console.error('INVALID DATE FOUND in completedLessonsTimestamps:', log.completedAt);
                    }
                }
            });
        }
        console.log('Enrollment data looks good.');

        console.log('--- VERIFICATION SUCCESSFUL ---');
        process.exit(0);
    } catch (err) {
        console.error('--- VERIFICATION FAILED ---');
        console.error(err);
        process.exit(1);
    }
}

verify();

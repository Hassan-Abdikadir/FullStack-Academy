import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Mocking models and dependencies
import Enrollment from './backend/models/Enrollment.js';
import Course from './backend/models/Course.js';
import Certificate from './backend/models/Certificate.js';
import Score from './backend/models/Score.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, 'backend/.env') });

const studentId = "60d5ecb862171d2008c2a123"; // Dummy ID, will use first student in DB

async function test() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/E-Learning-System');
        console.log('Connected to DB');

        const user = await mongoose.model('User').findOne({ role: 'student' });
        if (!user) {
            console.log('No student found');
            return;
        }
        console.log('Testing with student:', user.fullName, 'ID:', user._id);
        
        const studentId = user._id;

        // 1. Basic Counts
        const enrollments = await Enrollment.find({ studentId })
            .populate("courseId", "title thumbnail department level instructorId price status totalLessons");
        console.log('Enrollments found:', enrollments.length);

        const certificates = await Certificate.find({ studentId })
            .populate("courseId", "title thumbnail department");
        console.log('Certificates found:', certificates.length);

        const scores = await Score.find({ studentId })
            .populate("courseId", "title");
        console.log('Scores found:', scores.length);

        // 2. Calculate Weekly Activity (Last 7 Days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const activityMap = {}; 
        enrollments.forEach(enr => {
            (enr.completedLessonsTimestamps || []).forEach(log => {
                if (log && log.completedAt) {
                    const logDate = new Date(log.completedAt);
                    if (!isNaN(logDate) && logDate >= sevenDaysAgo) {
                        const dateKey = logDate.toISOString().split('T')[0];
                        activityMap[dateKey] = (activityMap[dateKey] || 0) + 1;
                    }
                }
            });
        });

        const weeklyActivity = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toISOString().split('T')[0];
            weeklyActivity.push({
                day: d.toLocaleDateString('en-US', { weekday: 'short' }),
                count: activityMap[key] || 0
            });
        }
        console.log('Weekly Activity calculated');

        // 3. Recommended Courses
        const userDepts = [...new Set(enrollments.map(e => e.courseId?.department))].filter(Boolean);
        const recommendations = await Course.find({
            status: "published",
            _id: { $nin: enrollments.map(e => e.courseId?._id).filter(Boolean) },
            department: { $in: userDepts.length > 0 ? userDepts : ["Frontend", "Backend", "Design"] }
        }).limit(4);
        console.log('Recommendations found:', recommendations.length);

        // 4. Focus Areas
        const deptCounts = {};
        let totalDepts = 0;
        enrollments.forEach(e => {
            const dept = e.courseId?.department || 'General';
            deptCounts[dept] = (deptCounts[dept] || 0) + 1;
            totalDepts++;
        });
        
        const colors = ['#0563f3', '#10b981', '#ec4899', '#f59e0b', '#8b5cf6'];
        const focusAreas = Object.keys(deptCounts).map((dept, i) => ({
            subject: dept,
            percent: totalDepts > 0 ? Math.round((deptCounts[dept] / totalDepts) * 100) : 0,
            color: colors[i % colors.length]
        })).sort((a, b) => b.percent - a.percent).slice(0, 3);
        console.log('Focus Areas calculated');

        // 5. Learning Path
        const learningPath = enrollments.slice(0, 4).map(e => {
            const progress = e.progressPercentage || 0;
            let status = 'locked';
            let date = 'Upcoming';
            if (progress >= 100) {
                status = 'completed';
                const lastLog = e.completedLessonsTimestamps && e.completedLessonsTimestamps.length > 0 
                    ? e.completedLessonsTimestamps[e.completedLessonsTimestamps.length - 1] 
                    : null;
                date = lastLog && lastLog.completedAt ? new Date(lastLog.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Completed';
            } else if (progress > 0) {
                status = 'current';
                date = 'In Progress';
            } else {
                status = 'current';
                date = 'Just Started';
            }
            return {
                title: e.courseId?.title || 'Unknown Course',
                status,
                date
            };
        });
        console.log('Learning Path calculated');

        console.log('SUCCESS: Dashboard data generated successfully');
        process.exit(0);
    } catch (error) {
        console.error('FAILURE:', error);
        process.exit(1);
    }
}

test();

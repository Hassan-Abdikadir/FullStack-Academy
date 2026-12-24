import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import Course from './models/Course.js';
import Lesson from './models/Lesson.js';

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to DB");

        const courses = await Course.find();
        console.log(`Found ${courses.length} courses`);

        let insertedCount = 0;
        for (const c of courses) {
            const lessonsCount = await Lesson.countDocuments({ courseId: c._id });
            if (lessonsCount === 0 && c.totalLessons > 0) {
                const lessonsToInsert = [];
                for (let i = 1; i <= c.totalLessons; i++) {
                    lessonsToInsert.push({
                        courseId: c._id,
                        title: `Module ${i}: Core Concept`,
                        description: `This is the description for lesson ${i} of ${c.title}.`,
                        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                        duration: Math.floor(Math.random() * 15) + 5,
                        order: i,
                        isPublished: true
                    });
                }
                await Lesson.insertMany(lessonsToInsert);
                insertedCount += lessonsToInsert.length;
            }
        }
        
        console.log(`Inserted ${insertedCount} missing lessons`);
        process.exit(0);
    } catch(err) {
        console.error(err);
        process.exit(1);
    }
}
run();

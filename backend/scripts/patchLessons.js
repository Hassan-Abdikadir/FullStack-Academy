import mongoose from 'mongoose';
import { config } from 'dotenv';
import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import { generateProfessionalLessons } from '../utils/lessonGenerator.js';
import { courseSyllabuses } from '../data/courseSyllabuses.js';

config({ path: '../.env' }); // load env from backend dir

const patchDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/E-Learning-System");
        console.log("Connected to MongoDB.");

        const courses = await Course.find();
        console.log(`Found ${courses.length} courses to update.`);

        let totalLessonsInserted = 0;

        for (const course of courses) {
            // Delete old lessons for this course
            await Lesson.deleteMany({ courseId: course._id });

            // Generate new lessons
            const courseLessons = generateProfessionalLessons(course._id, course.title, course.department);
            
            // Insert new lessons
            if (courseLessons.length > 0) {
                await Lesson.insertMany(courseLessons);
                totalLessonsInserted += courseLessons.length;
            }

            // Update course totalLessons
            course.totalLessons = courseLessons.length;
            await course.save();
        }

        console.log(`Successfully patched database. Inserted ${totalLessonsInserted} new professional lessons.`);
        process.exit(0);
    } catch (error) {
        console.error("Error patching database:", error);
        process.exit(1);
    }
};

patchDatabase();

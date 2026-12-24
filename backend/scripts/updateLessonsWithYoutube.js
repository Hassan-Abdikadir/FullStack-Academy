import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Lesson from './models/Lesson.js';
import Course from './models/Course.js';

dotenv.config();

const popularVideos = [
    { url: "https://www.youtube.com/watch?v=zJSY8tbf_ys", title: "Frontend Web Development Bootcamp Course", duration: 1260 },
    { url: "https://www.youtube.com/watch?v=PkZNo7MFNFg", title: "Learn JavaScript - Full Course for Beginners", duration: 206 },
    { url: "https://www.youtube.com/watch?v=8dWL3wF_OMw", title: "React JS Full Course 2023", duration: 60 },
    { url: "https://www.youtube.com/watch?v=bMknfKXIFA8", title: "React Course - Beginner's Tutorial", duration: 700 },
    { url: "https://www.youtube.com/watch?v=HXV3zeQKqGY", title: "SQL Tutorial - Full Database Course for Beginners", duration: 260 },
    { url: "https://www.youtube.com/watch?v=z0n1aQ3IxWI", title: "TypeScript Course for Beginners", duration: 60 },
    { url: "https://www.youtube.com/watch?v=8GXI2AIepKQ", title: "Bro Code HTML Tutorial", duration: 55 },
    { url: "https://www.youtube.com/watch?v=SpCUuyZZTp8", title: "Bro Code CSS Tutorial", duration: 65 }
];

const updateLessons = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB connected.');

        const lessons = await Lesson.find({});
        console.log(`Found ${lessons.length} lessons to update.`);

        let updatedCount = 0;
        for (const lesson of lessons) {
            const randomVideo = popularVideos[Math.floor(Math.random() * popularVideos.length)];
            
            lesson.videoUrl = randomVideo.url;
            // Optionally, update the title to sound like a module part, or keep original title and just update duration and videoUrl
            lesson.duration = randomVideo.duration;
            await lesson.save();
            updatedCount++;
        }

        console.log(`Successfully updated ${updatedCount} lessons with popular YouTube videos.`);
        process.exit(0);
    } catch (err) {
        console.error('Error updating lessons:', err);
        process.exit(1);
    }
};

updateLessons();

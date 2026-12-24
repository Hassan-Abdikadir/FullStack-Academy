import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ytSearch from 'yt-search';
import Lesson from './models/Lesson.js';
import Course from './models/Course.js';

dotenv.config();

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const updateLessons = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB connected.');

        // Get all courses to have context for searching
        const courses = await Course.find({});
        const courseMap = {};
        courses.forEach(c => {
            courseMap[c._id.toString()] = c;
        });

        const lessons = await Lesson.find({});
        console.log(`Found ${lessons.length} lessons to update.`);

        let updatedCount = 0;
        let failedCount = 0;

        for (const lesson of lessons) {
            try {
                const course = courseMap[lesson.courseId.toString()];
                if (!course) {
                    console.log(`Course not found for lesson: ${lesson.title}. Skipping...`);
                    failedCount++;
                    continue;
                }

                // Construct a targeted search query
                // Using course title and lesson title to get the most relevant open source content
                const searchQuery = `${course.title} ${lesson.title} tutorial in english`;
                console.log(`Searching for: "${searchQuery}"...`);

                const searchResults = await ytSearch(searchQuery);
                const videos = searchResults.videos;

                if (videos && videos.length > 0) {
                    // Pick the best match (first video)
                    const topVideo = videos[0];
                    
                    // Update lesson data
                    lesson.videoUrl = topVideo.url;
                    // yt-search returns duration in seconds, lesson model expects minutes
                    lesson.duration = Math.max(1, Math.round(topVideo.duration.seconds / 60));
                    
                    await lesson.save();
                    console.log(`✅ Updated: ${lesson.title} -> ${topVideo.title} (${lesson.duration}m)`);
                    updatedCount++;
                } else {
                    console.log(`❌ No videos found for: ${lesson.title}`);
                    failedCount++;
                }

                // Add a small delay to avoid rate-limiting if there are many lessons
                await delay(1000);

            } catch (err) {
                console.error(`Error updating lesson ${lesson.title}:`, err.message);
                failedCount++;
            }
        }

        console.log(`\n🎉 Process complete! Successfully updated ${updatedCount} lessons. Failed: ${failedCount}.`);
        process.exit(0);
    } catch (err) {
        console.error('Fatal error updating lessons:', err);
        process.exit(1);
    }
};

updateLessons();

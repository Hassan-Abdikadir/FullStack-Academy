import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import ytSearch from 'yt-search';

import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import { courseSyllabuses } from '../data/courseSyllabuses.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const CACHE_FILE = path.resolve(process.cwd(), 'data/youtube_cache.json');

// Helper to delay execution
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Curated top-tier educational YouTube videos as high-quality fallbacks for 100% exact matching
const FALLBACK_VIDEOS = {
    // Frontend
    html: { url: "https://www.youtube.com/watch?v=kUMe1FH4WHY", title: "HTML Tutorial for Beginners", duration: 60 },
    css: { url: "https://www.youtube.com/watch?v=1Rs2ND1ryYc", title: "CSS Tutorial for Beginners", duration: 120 },
    javascript: { url: "https://www.youtube.com/watch?v=PkZNo7MFNFg", title: "Learn JavaScript - Full Course", duration: 206 },
    react: { url: "https://www.youtube.com/watch?v=bMknfKXIFA8", title: "React JS Course for Beginners", duration: 700 },
    nextjs: { url: "https://www.youtube.com/watch?v=ZVnjOPwW4Vg", title: "Next.js 14 Tutorial", duration: 180 },
    typescript: { url: "https://www.youtube.com/watch?v=z0n1aQ3IxWI", title: "TypeScript Full Course", duration: 60 },
    tailwind: { url: "https://www.youtube.com/watch?v=mr15Xut1c2M", title: "Tailwind CSS Tutorial", duration: 110 },
    vue: { url: "https://www.youtube.com/watch?v=FXpIoQ_rT_c", title: "Vue 3 & Composition API", duration: 150 },
    accessibility: { url: "https://www.youtube.com/watch?v=cOmehxAU_4s", title: "Web Accessibility (a11y)", duration: 45 },
    svelte: { url: "https://www.youtube.com/watch?v=uK7V23MzyN8", title: "Svelte & SvelteKit Tutorial", duration: 90 },
    performance: { url: "https://www.youtube.com/watch?v=0fONene3OIA", title: "Web Performance Optimization", duration: 75 },
    
    // Backend
    node: { url: "https://www.youtube.com/watch?v=Oe421EPjeBE", title: "Node.js & Express Course", duration: 500 },
    express: { url: "https://www.youtube.com/watch?v=SccSCuHhOw0", title: "Express.js Tutorial", duration: 95 },
    python: { url: "https://www.youtube.com/watch?v=rfscVS0vtbw", title: "Python Programming Course", duration: 270 },
    django: { url: "https://www.youtube.com/watch?v=F5mRW0M-A0E", title: "Django Course for Beginners", duration: 210 },
    fastapi: { url: "https://www.youtube.com/watch?v=tLKKmouUams", title: "FastAPI Tutorial", duration: 140 },
    java: { url: "https://www.youtube.com/watch?v=35EQXmHKZYs", title: "Java Spring Boot Full Course", duration: 420 },
    spring: { url: "https://www.youtube.com/watch?v=35EQXmHKZYs", title: "Spring Boot Tutorial", duration: 420 },
    csharp: { url: "https://www.youtube.com/watch?v=hJNqT7f46P4", title: "C# and ASP.NET Core Course", duration: 320 },
    dotnet: { url: "https://www.youtube.com/watch?v=hJNqT7f46P4", title: "ASP.NET Core Tutorial", duration: 320 },
    php: { url: "https://www.youtube.com/watch?v=MYyJ4PuL4pY", title: "PHP and Laravel Tutorial", duration: 280 },
    laravel: { url: "https://www.youtube.com/watch?v=MYyJ4PuL4pY", title: "Laravel Course for Beginners", duration: 280 },
    go: { url: "https://www.youtube.com/watch?v=yyUHQIec83I", title: "Golang Programming Course", duration: 390 },
    golang: { url: "https://www.youtube.com/watch?v=yyUHQIec83I", title: "Go Web Services", duration: 390 },
    ruby: { url: "https://www.youtube.com/watch?v=fmyvWz5mwdc", title: "Ruby on Rails Course", duration: 240 },
    rails: { url: "https://www.youtube.com/watch?v=fmyvWz5mwdc", title: "Ruby on Rails Tutorial", duration: 240 },
    security: { url: "https://www.youtube.com/watch?v=rX8m54ySQ-s", title: "Web Security & Cryptography", duration: 110 },
    serverless: { url: "https://www.youtube.com/watch?v=78pT50m_5p0", title: "Serverless AWS Lambda", duration: 105 },

    // Databases
    mongo: { url: "https://www.youtube.com/watch?v=ExcRbA7Y_28", title: "MongoDB Full Course", duration: 150 },
    mysql: { url: "https://www.youtube.com/watch?v=7S_tz1z_5bA", title: "MySQL Full Course for Beginners", duration: 260 },
    postgres: { url: "https://www.youtube.com/watch?v=SpwzRDUQ1GI", title: "PostgreSQL Database Course", duration: 250 },
    redis: { url: "https://www.youtube.com/watch?v=Hbt56gFj998", title: "Redis Full Course", duration: 90 },
    firebase: { url: "https://www.youtube.com/watch?v=fgDPyG-yV2s", title: "Firebase & Firestore Course", duration: 130 },
    sql: { url: "https://www.youtube.com/watch?v=HXV3zeQKqGY", title: "SQL Full Database Course", duration: 260 },
    database: { url: "https://www.youtube.com/watch?v=HXV3zeQKqGY", title: "Database Design & Normalization", duration: 260 },

    // APIs
    graphql: { url: "https://www.youtube.com/watch?v=ed8SzALpx1Q", title: "GraphQL with Apollo Course", duration: 120 },
    websocket: { url: "https://www.youtube.com/watch?v=1BfCnjr_Vjg", title: "WebSockets & Socket.io Tutorial", duration: 80 },
    microservices: { url: "https://www.youtube.com/watch?v=rv4yJ11dNTs", title: "Microservices Architecture", duration: 220 },
    postman: { url: "https://www.youtube.com/watch?v=r3D-C2bNnC0", title: "API Testing with Postman", duration: 100 },
    grpc: { url: "https://www.youtube.com/watch?v=gnchfO3OES4", title: "gRPC and Protobuf Course", duration: 115 },
    api: { url: "https://www.youtube.com/watch?v=lsMQRaeKNDk", title: "REST API Design & Security", duration: 90 },
    gateway: { url: "https://www.youtube.com/watch?v=uESW8R53Hjw", title: "API Gateway & Rate Limiting", duration: 70 },
};

// Find the best fallback video based on course/lesson title
const getSmartFallback = (courseTitle, lessonTitle) => {
    const combined = `${courseTitle} ${lessonTitle}`.toLowerCase();
    
    // Exact word matching to pick the correct video
    if (combined.includes("react")) return FALLBACK_VIDEOS.react;
    if (combined.includes("next.js") || combined.includes("nextjs")) return FALLBACK_VIDEOS.nextjs;
    if (combined.includes("typescript") || combined.includes(" ts")) return FALLBACK_VIDEOS.typescript;
    if (combined.includes("tailwind")) return FALLBACK_VIDEOS.tailwind;
    if (combined.includes("vue")) return FALLBACK_VIDEOS.vue;
    if (combined.includes("svelte")) return FALLBACK_VIDEOS.svelte;
    if (combined.includes("accessibility") || combined.includes("a11y")) return FALLBACK_VIDEOS.accessibility;
    if (combined.includes("performance") || combined.includes("speed")) return FALLBACK_VIDEOS.performance;
    if (combined.includes("html")) return FALLBACK_VIDEOS.html;
    if (combined.includes("css")) return FALLBACK_VIDEOS.css;
    
    if (combined.includes("django")) return FALLBACK_VIDEOS.django;
    if (combined.includes("fastapi")) return FALLBACK_VIDEOS.fastapi;
    if (combined.includes("flask")) return FALLBACK_VIDEOS.fastapi;
    if (combined.includes("python")) return FALLBACK_VIDEOS.python;
    if (combined.includes("spring") || combined.includes("boot")) return FALLBACK_VIDEOS.spring;
    if (combined.includes("java")) return FALLBACK_VIDEOS.java;
    if (combined.includes("asp.net") || combined.includes("c#") || combined.includes("csharp")) return FALLBACK_VIDEOS.csharp;
    if (combined.includes("laravel")) return FALLBACK_VIDEOS.laravel;
    if (combined.includes("php")) return FALLBACK_VIDEOS.php;
    if (combined.includes("golang") || combined.includes("go ")) return FALLBACK_VIDEOS.go;
    if (combined.includes("ruby") || combined.includes("rails")) return FALLBACK_VIDEOS.ruby;
    if (combined.includes("security") || combined.includes("exploit") || combined.includes("threat")) return FALLBACK_VIDEOS.security;
    if (combined.includes("serverless") || combined.includes("lambda")) return FALLBACK_VIDEOS.serverless;
    if (combined.includes("node") || combined.includes("express")) return FALLBACK_VIDEOS.node;
    
    if (combined.includes("mongo")) return FALLBACK_VIDEOS.mongo;
    if (combined.includes("mysql")) return FALLBACK_VIDEOS.mysql;
    if (combined.includes("postgres")) return FALLBACK_VIDEOS.postgres;
    if (combined.includes("redis")) return FALLBACK_VIDEOS.redis;
    if (combined.includes("firebase") || combined.includes("firestore")) return FALLBACK_VIDEOS.firebase;
    if (combined.includes("sql")) return FALLBACK_VIDEOS.sql;
    if (combined.includes("database") || combined.includes("normalization") || combined.includes("index")) return FALLBACK_VIDEOS.database;

    if (combined.includes("graphql")) return FALLBACK_VIDEOS.graphql;
    if (combined.includes("websocket") || combined.includes("socket.io")) return FALLBACK_VIDEOS.websocket;
    if (combined.includes("microservice")) return FALLBACK_VIDEOS.microservices;
    if (combined.includes("postman")) return FALLBACK_VIDEOS.postman;
    if (combined.includes("grpc")) return FALLBACK_VIDEOS.grpc;
    if (combined.includes("gateway")) return FALLBACK_VIDEOS.gateway;
    if (combined.includes("api")) return FALLBACK_VIDEOS.api;

    // Absolute fallback
    return { url: "https://www.youtube.com/watch?v=zJSY8tbf_ys", title: "Frontend Web Development Bootcamp Course", duration: 1260 };
};

const run = async () => {
    try {
        console.log("🚀 Starting database lessons sync with matching YouTube videos...");
        await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/E-Learning-System");
        console.log("✅ Connected to MongoDB.");

        // Load Cache
        let cache = {};
        if (fs.existsSync(CACHE_FILE)) {
            try {
                cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
                console.log(`📦 Loaded ${Object.keys(cache).length} cached video mappings.`);
            } catch (err) {
                console.error("⚠️ Failed to parse cache file, starting fresh.");
            }
        }

        const courses = await Course.find();
        console.log(`📚 Found ${courses.length} courses in database.`);

        let totalLessonsInserted = 0;
        let ytSearchCalls = 0;

        for (const course of courses) {
            console.log(`\n--------------------------------------------------`);
            console.log(`📖 Processing Course: "${course.title}" (${course.department})`);
            
            // Get syllabus matching the course title
            const syllabus = courseSyllabuses[course.title];
            if (!syllabus) {
                console.log(`⚠️ No syllabus found for: "${course.title}". Using fallback generator.`);
            }

            // Delete existing lessons for this course to start fresh and clean
            const { deletedCount } = await Lesson.deleteMany({ courseId: course._id });
            console.log(`🗑️ Deleted ${deletedCount} old lessons.`);

            const lessonsToInsert = [];
            let totalCourseDuration = 0;

            const topics = syllabus || [];
            // If no syllabus, let's auto-generate 10 logical lessons
            if (topics.length === 0) {
                const subject = course.title.replace(/(Fundamentals|Programming|Development|Framework|Mastery|Crash Course|Advanced Queries|Introduction to|Architecture|Engineering)/gi, '').trim() || course.title;
                for (let i = 1; i <= 10; i++) {
                    if (i === 1) topics.push({ title: `Introduction to ${subject}`, description: `Overview of ${subject} and architecture.` });
                    else if (i === 2) topics.push({ title: `Setting up ${subject}`, description: `Setting up your workspace for ${subject}.` });
                    else if (i === 10) topics.push({ title: `Real-World Project with ${subject}`, description: `Building a fully functional project.` });
                    else topics.push({ title: `Module ${i}: Core Principles of ${subject}`, description: `Deep dive into advanced concepts of ${subject}.` });
                }
            }

            for (let i = 0; i < topics.length; i++) {
                const topic = topics[i];
                const lessonTitle = topic.title.startsWith("Module") ? topic.title : `Module ${i + 1}: ${topic.title}`;
                const cacheKey = `${course.title} - ${topic.title}`.trim();
                
                let videoUrl = "";
                let videoDuration = 10; // Default minutes
                let source = "fallback";

                if (cache[cacheKey]) {
                    videoUrl = cache[cacheKey].url;
                    videoDuration = cache[cacheKey].duration;
                    source = "cache";
                } else {
                    // Search YouTube
                    const searchQuery = `${course.title} ${topic.title} tutorial in english`.trim();
                    try {
                        console.log(`🔍 YouTube Search [Call #${++ytSearchCalls}]: "${searchQuery}"`);
                        const searchResults = await ytSearch(searchQuery);
                        const videos = searchResults.videos;

                        if (videos && videos.length > 0) {
                            const topVideo = videos[0];
                            videoUrl = topVideo.url;
                            videoDuration = Math.max(2, Math.round(topVideo.duration.seconds / 60)); // convert seconds to minutes
                            source = "youtube";
                            
                            // Save to cache
                            cache[cacheKey] = {
                                url: videoUrl,
                                duration: videoDuration,
                                title: topVideo.title
                            };
                            fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 4));
                        }
                    } catch (err) {
                        console.log(`⚠️ Search failed for: "${searchQuery}". Details: ${err.message}`);
                    }

                    // Fallback if search failed or returned nothing
                    if (!videoUrl) {
                        const fallback = getSmartFallback(course.title, topic.title);
                        videoUrl = fallback.url;
                        videoDuration = fallback.duration;
                        source = "fallback-catalog";
                    }

                    // Sleep 1 second to avoid rate limits on YouTube
                    await delay(1000);
                }

                console.log(`   🔸 Lesson #${i + 1}: "${lessonTitle}"`);
                console.log(`      Video: ${videoUrl} [${videoDuration}m] (${source})`);

                lessonsToInsert.push({
                    courseId: course._id,
                    title: lessonTitle,
                    description: topic.description,
                    videoUrl: videoUrl,
                    duration: videoDuration,
                    order: i + 1,
                    isPublished: true
                });

                totalCourseDuration += videoDuration;
            }

            // Insert new lessons in batch
            if (lessonsToInsert.length > 0) {
                await Lesson.insertMany(lessonsToInsert);
                totalLessonsInserted += lessonsToInsert.length;
            }

            // Update course totals
            course.totalLessons = lessonsToInsert.length;
            course.totalDuration = totalCourseDuration;
            await course.save();
            console.log(`✅ Saved Course. Total Lessons: ${course.totalLessons}, Total Duration: ${course.totalDuration} minutes.`);
        }

        console.log(`\n==================================================`);
        console.log(`🎉 Success! Patched ${courses.length} courses.`);
        console.log(`🚀 Inserted ${totalLessonsInserted} new matching lessons into 'lessons' collection.`);
        
        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error("❌ Fatal sync error:", err);
        process.exit(1);
    }
};

run();

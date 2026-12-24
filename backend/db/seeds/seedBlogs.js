import mongoose from "mongoose";
import dotenv from "dotenv";
import Blog from "../../models/Blog.js";
import ConnectDB from "../../config/db.js";

dotenv.config({ path: '../../.env' });

const blogs = [
    {
        title: "Mastering React Hooks in 2026",
        slug: "mastering-react-hooks-2026",
        excerpt: "Learn how to use the latest React Hooks to build performant and scalable frontend applications.",
        content: "React Hooks have revolutionized how we build components. In this guide, we explore advanced patterns for useMemo, useCallback, and custom hooks...",
        thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=2070&auto=format&fit=crop",
        author: "Hassan Abdikadir",
        category: "Frontend Development",
        tags: ["React", "JavaScript", "Frontend"],
        readingTime: "8 min read",
        views: 1250,
        likes: 120,
    },
    {
        title: "Building Scalable Microservices with Node.js",
        slug: "building-scalable-microservices-nodejs",
        excerpt: "A comprehensive guide to designing and deploying microservices architecture using Node.js and Docker.",
        content: "Microservices offer flexibility and scalability. This article covers service discovery, API gateways, and inter-service communication...",
        thumbnail: "https://images.unsplash.com/photo-1558494949-ef010cbdcc51?q=80&w=2026&auto=format&fit=crop",
        author: "Mohamoud Ahmed",
        category: "Backend Development",
        tags: ["Node.js", "Microservices", "Docker"],
        readingTime: "12 min read",
        views: 2100,
        likes: 185,
    },
    {
        title: "The Future of Artificial Intelligence in Education",
        slug: "future-of-ai-in-education",
        excerpt: "How AI is transforming the way we learn and teach in the digital age.",
        content: "AI-powered personalized learning paths are becoming the norm. We discuss the impact of LLMs and adaptive learning systems...",
        thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070&auto=format&fit=crop",
        author: "Hassan Abdikadir",
        category: "Artificial Intelligence",
        tags: ["AI", "Education", "Machine Learning"],
        readingTime: "6 min read",
        views: 3400,
        likes: 250,
    },
    {
        title: "Security Best Practices for REST APIs",
        slug: "security-best-practices-rest-apis",
        excerpt: "Keep your data safe by implementing these essential security measures in your API development.",
        content: "Authentication, authorization, and rate limiting are crucial. We explore JWT, OAuth2, and SQL injection prevention...",
        thumbnail: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop",
        author: "Mohamoud Ahmed",
        category: "Cybersecurity",
        tags: ["Security", "API", "Backend"],
        readingTime: "10 min read",
        views: 950,
        likes: 75,
    },
    {
        title: "Optimizing MongoDB Performance for Large Datasets",
        slug: "optimizing-mongodb-performance",
        excerpt: "Tips and tricks for indexing and query optimization to keep your MongoDB database running fast.",
        content: "Indexing strategies and aggregation pipeline optimization can significantly improve performance. Learn how to analyze queries...",
        thumbnail: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=1922&auto=format&fit=crop",
        author: "Hassan Abdikadir",
        category: "Databases",
        tags: ["MongoDB", "Database", "Performance"],
        readingTime: "9 min read",
        views: 1100,
        likes: 90,
    }
];

const seedData = async () => {
    try {
        await ConnectDB();
        await Blog.deleteMany();
        await Blog.insertMany(blogs);
        console.log("Data Seeded Successfully");
        process.exit();
    } catch (error) {
        console.error("Error Seeding Data:", error);
        process.exit(1);
    }
};

seedData();

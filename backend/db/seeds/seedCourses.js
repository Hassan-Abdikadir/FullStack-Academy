/**
 * 🌱 STANDALONE SEED SCRIPT — FullStack Academy
 * Runs directly via: node seedCourses.js
 * No auth required — connects directly to MongoDB
 */

import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "../../.env" });

// ─── Inline Course Schema (avoids import chain issues) ──────────
const courseSchema = new mongoose.Schema(
    {
        title:          { type: String, required: true, trim: true },
        description:    { type: String, required: true },
        department:     { type: String, required: true },
        level:          { type: String, enum: ["beginner", "intermediate", "advanced"], required: true },
        instructorId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        instructorName: { type: String, default: "" },
        price:          { type: Number, default: 0 },
        thumbnail:      { type: String, default: null },
        totalLessons:   { type: Number, default: 0 },
        totalDuration:  { type: Number, default: 0 },
        status:         { type: String, enum: ["draft", "published", "rejected"], default: "draft" },
    },
    { timestamps: true, collection: "courses" }
);

const userSchema = new mongoose.Schema(
    {
        name:     String,
        email:    String,
        password: String,
        role:     { type: String, default: "student" },
    },
    { timestamps: true, collection: "users" }
);

const Course = mongoose.model("Course", courseSchema, "courses");
const User = mongoose.model("User", userSchema, "users");

// ─── Seed Data: 10 courses × 4 departments = 40 courses ─────────
const instructors = ["Hassan Abdikadir", "Mohamoud Ahmed"];
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const lessons = () => Math.floor(Math.random() * 20) + 8;

const coursesData = [
    // ══════════════════════════════════════════════
    // FRONTEND — 10 courses
    // ══════════════════════════════════════════════
    {
        title: "HTML & CSS Fundamentals",
        description: "Master the building blocks of the web. Learn semantic HTML5, modern CSS3, flexbox, grid, and responsive design from scratch. Build beautiful, accessible web pages.",
        department: "Frontend", level: "beginner", price: 0,
        thumbnail: "https://images.unsplash.com/photo-1621839673705-6617adf9e890?w=600&q=80",
        totalDuration: 420,
    },
    {
        title: "JavaScript Programming",
        description: "Take a deep dive into JavaScript — the language of the web. DOM manipulation, ES6+, async/await, closures, and real-world projects that build your portfolio.",
        department: "Frontend", level: "beginner", price: 49,
        thumbnail: "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=600&q=80",
        totalDuration: 600,
    },
    {
        title: "React.js Development",
        description: "Build powerful SPAs using React 18. Covers components, hooks, context API, Redux Toolkit, React Query, and integrating with REST APIs and GraphQL backends.",
        department: "Frontend", level: "intermediate", price: 79,
        thumbnail: "https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=600&q=80",
        totalDuration: 720,
    },
    {
        title: "Next.js 14 Framework",
        description: "Full-stack React framework with Server Components, SSR, SSG, API Routes, and App Router. Build production-grade, SEO-optimized applications at scale.",
        department: "Frontend", level: "intermediate", price: 89,
        thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80",
        totalDuration: 660,
    },
    {
        title: "TypeScript for Frontend Developers",
        description: "Level up your JavaScript with TypeScript — static typing, interfaces, generics, utility types, and strict type-safe React applications that scale confidently.",
        department: "Frontend", level: "intermediate", price: 59,
        thumbnail: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=600&q=80",
        totalDuration: 480,
    },
    {
        title: "Tailwind CSS Mastery",
        description: "Design stunning UI at speed with Tailwind CSS utility classes. Build responsive layouts, dark modes, and component libraries without writing custom CSS.",
        department: "Frontend", level: "beginner", price: 39,
        thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80",
        totalDuration: 360,
    },
    {
        title: "Vue.js 3 & Composition API",
        description: "Master Vue.js 3 from scratch. Composition API, Pinia state management, Vue Router 4, and building real-world applications with the full Vue.js ecosystem.",
        department: "Frontend", level: "beginner", price: 0,
        thumbnail: "https://images.unsplash.com/photo-1581276879432-15e50529f34b?w=600&q=80",
        totalDuration: 300,
    },
    {
        title: "Web Accessibility (a11y)",
        description: "Make the web usable for everyone. Learn ARIA roles, screen-reader testing, keyboard navigation, color contrast, and WCAG 2.1 compliance standards.",
        department: "Frontend", level: "intermediate", price: 0,
        thumbnail: "https://images.unsplash.com/photo-1551033406-611cf9a28f67?w=600&q=80",
        totalDuration: 240,
    },
    {
        title: "Svelte & SvelteKit",
        description: "Build incredibly fast, low-overhead web applications using Svelte — reactive declarations, stores, animations, transitions, and SvelteKit file-based routing.",
        department: "Frontend", level: "advanced", price: 65,
        thumbnail: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=600&q=80",
        totalDuration: 400,
    },
    {
        title: "Frontend Performance Engineering",
        description: "Optimize for speed, Core Web Vitals, and 100/100 Lighthouse scores. Lazy loading, code-splitting, image optimization, CDN strategies, and service workers.",
        department: "Frontend", level: "advanced", price: 85,
        thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80",
        totalDuration: 380,
    },

    // ══════════════════════════════════════════════
    // BACKEND — 10 courses
    // ══════════════════════════════════════════════
    {
        title: "Node.js & Express Mastery",
        description: "Build fast, scalable RESTful APIs with Node.js and Express. Covers routing, middleware, JWT authentication, file uploads, and database integration.",
        department: "Backend", level: "intermediate", price: 79,
        thumbnail: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&q=80",
        totalDuration: 600,
    },
    {
        title: "Python Backend Development",
        description: "Server-side programming with Python. Learn Flask, FastAPI, SQLAlchemy ORM, JWT authentication, async endpoints, and solid REST API design principles.",
        department: "Backend", level: "beginner", price: 0,
        thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&q=80",
        totalDuration: 540,
    },
    {
        title: "Django REST Framework",
        description: "Rapid web development with Django. Models, Views, Serializers, JWT with DRF, Celery task queues, Redis caching, and production deployment on AWS.",
        department: "Backend", level: "intermediate", price: 85,
        thumbnail: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=600&q=80",
        totalDuration: 660,
    },
    {
        title: "Java Spring Boot",
        description: "Enterprise-grade backend development with Spring Boot. Dependency injection, Spring Data JPA, Spring Security 6, microservices patterns, and Docker deployment.",
        department: "Backend", level: "advanced", price: 99,
        thumbnail: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&q=80",
        totalDuration: 720,
    },
    {
        title: "ASP.NET Core & C#",
        description: "Build enterprise-grade scalable web APIs with ASP.NET Core 8. MVC pattern, Entity Framework Core, Identity, SignalR real-time, and Azure cloud deployment.",
        department: "Backend", level: "advanced", price: 99,
        thumbnail: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&q=80",
        totalDuration: 700,
    },
    {
        title: "PHP Laravel Development",
        description: "Modern PHP development with Laravel 11. Eloquent ORM, Blade templates, queues, broadcasting with Pusher, Sanctum auth, and comprehensive Pest testing.",
        department: "Backend", level: "intermediate", price: 75,
        thumbnail: "https://images.unsplash.com/photo-1542903660-eedba2cda473?w=600&q=80",
        totalDuration: 580,
    },
    {
        title: "Go (Golang) for Web Services",
        description: "Learn Google's Go language for backend services. Goroutines, channels, excellent concurrency model, high-performance HTTP servers, and building microservices.",
        department: "Backend", level: "intermediate", price: 55,
        thumbnail: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=600&q=80",
        totalDuration: 420,
    },
    {
        title: "Ruby on Rails Crash Course",
        description: "Build a full web application in days. Convention over configuration, Active Record, Turbo, Hotwire, Action Cable, and deploying to modern cloud platforms.",
        department: "Backend", level: "beginner", price: 0,
        thumbnail: "https://images.unsplash.com/photo-1580894732444-8ecbef79bd14?w=600&q=80",
        totalDuration: 280,
    },
    {
        title: "Backend Security Engineering",
        description: "Harden your backend against attacks. SQL injection prevention, XSS, CSRF, rate limiting, encryption at rest, secrets management, and pen testing basics.",
        department: "Backend", level: "advanced", price: 95,
        thumbnail: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=80",
        totalDuration: 500,
    },
    {
        title: "Serverless & Cloud Functions",
        description: "Build and deploy serverless applications on AWS Lambda, Vercel Edge Functions, and Cloudflare Workers. Event-driven architecture, cold starts, and cost optimization.",
        department: "Backend", level: "intermediate", price: 69,
        thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80",
        totalDuration: 350,
    },

    // ══════════════════════════════════════════════
    // DATABASES — 10 courses
    // ══════════════════════════════════════════════
    {
        title: "MongoDB Database Development",
        description: "Master NoSQL development with MongoDB. Schemas, aggregation pipelines, indexing strategies, Atlas cloud, change streams, and Mongoose ODM integration.",
        department: "Databases", level: "beginner", price: 0,
        thumbnail: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&q=80",
        totalDuration: 420,
    },
    {
        title: "MySQL Database Mastery",
        description: "Relational database design with MySQL 8. SQL queries, complex joins, stored procedures, transactions, views, triggers, and query optimization techniques.",
        department: "Databases", level: "beginner", price: 49,
        thumbnail: "https://images.unsplash.com/photo-1489875347897-49f64b51c1f8?w=600&q=80",
        totalDuration: 480,
    },
    {
        title: "PostgreSQL Advanced Queries",
        description: "Advanced relational database with PostgreSQL 16. Complex queries, CTEs, window functions, JSONB support, partitioning, full-text search, and performance tuning.",
        department: "Databases", level: "advanced", price: 79,
        thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80",
        totalDuration: 500,
    },
    {
        title: "Database Design & Normalization",
        description: "Learn to design clean, efficient databases. ER diagrams, normalization (1NF–BCNF), entity relationships, schema patterns, and avoiding common design anti-patterns.",
        department: "Databases", level: "intermediate", price: 55,
        thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80",
        totalDuration: 360,
    },
    {
        title: "NoSQL Database Systems",
        description: "Explore the world of NoSQL — Redis, Apache Cassandra, DynamoDB, and MongoDB. Architecture differences, use cases, CAP theorem, and horizontal scaling strategies.",
        department: "Databases", level: "intermediate", price: 69,
        thumbnail: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80",
        totalDuration: 440,
    },
    {
        title: "Redis Caching & Pub/Sub",
        description: "Speed up apps with Redis for caching, session management, sorted sets, pub/sub messaging, and task queues. Patterns, eviction policies, and Redis Cluster setup.",
        department: "Databases", level: "advanced", price: 0,
        thumbnail: "https://images.unsplash.com/photo-1550439062-609e1531270e?w=600&q=80",
        totalDuration: 200,
    },
    {
        title: "Introduction to SQL",
        description: "A complete beginner's guide to Structured Query Language. SELECT, INSERT, UPDATE, DELETE, filtering, sorting, grouping, and joining tables with real exercises.",
        department: "Databases", level: "beginner", price: 0,
        thumbnail: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=600&q=80",
        totalDuration: 180,
    },
    {
        title: "Database Performance & Indexing",
        description: "Identify and fix slow queries. B-tree vs. hash indexes, query execution plans, EXPLAIN ANALYZE, connection pooling, and monitoring with pg_stat_statements.",
        department: "Databases", level: "advanced", price: 75,
        thumbnail: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&q=80",
        totalDuration: 300,
    },
    {
        title: "Firebase & Firestore",
        description: "Build real-time apps fast with Google Firebase. Firestore security rules, real-time listeners, Cloud Functions, Firebase Auth, Storage, and Hosting deployment.",
        department: "Databases", level: "intermediate", price: 45,
        thumbnail: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80",
        totalDuration: 260,
    },
    {
        title: "Database Migrations & DevOps",
        description: "Version-control your database schema with Flyway, Liquibase, and Prisma Migrate. CI/CD integration, zero-downtime migrations, and disaster recovery strategies.",
        department: "Databases", level: "intermediate", price: 60,
        thumbnail: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&q=80",
        totalDuration: 220,
    },

    // ══════════════════════════════════════════════
    // APIs — 10 courses
    // ══════════════════════════════════════════════
    {
        title: "REST API Design & Development",
        description: "Design and build RESTful APIs following industry standards. HTTP methods, status codes, versioning, pagination, HATEOAS, and Swagger/OpenAPI documentation.",
        department: "APIs", level: "intermediate", price: 69,
        thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
        totalDuration: 480,
    },
    {
        title: "GraphQL APIs with Apollo",
        description: "Move beyond REST with GraphQL. Queries, mutations, subscriptions, custom resolvers, DataLoader for N+1 prevention, and Apollo Server + Client integration.",
        department: "APIs", level: "intermediate", price: 79,
        thumbnail: "https://images.unsplash.com/photo-1562577309-4932fdd64cd1?w=600&q=80",
        totalDuration: 520,
    },
    {
        title: "API Security & OAuth 2.0",
        description: "Secure your APIs with JWT, OAuth 2.0 flows, API keys, rate limiting, CORS, HTTPS enforcement, and OWASP API Security Top 10 best practices.",
        department: "APIs", level: "advanced", price: 89,
        thumbnail: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=80",
        totalDuration: 560,
    },
    {
        title: "Microservices Architecture",
        description: "Break monoliths into scalable microservices. gRPC, Kafka message queues, Docker, Kubernetes, API gateways, service mesh, and distributed tracing with Jaeger.",
        department: "APIs", level: "advanced", price: 109,
        thumbnail: "https://images.unsplash.com/photo-1571786256017-aee7a0c009b6?w=600&q=80",
        totalDuration: 700,
    },
    {
        title: "API Testing with Postman",
        description: "Test APIs like a pro using Postman. Collections, environments, automated test scripts with Chai, Newman CLI, mock servers, and CI/CD pipeline integration.",
        department: "APIs", level: "beginner", price: 0,
        thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80",
        totalDuration: 300,
    },
    {
        title: "WebSockets & Real-Time APIs",
        description: "Build live chat, collaborative tools, and real-time dashboards using WebSockets and Socket.io. Rooms, namespaces, scaling with Redis adapter, and auth.",
        department: "APIs", level: "intermediate", price: 49,
        thumbnail: "https://images.unsplash.com/photo-1534972195531-d756b9bfa9f2?w=600&q=80",
        totalDuration: 360,
    },
    {
        title: "Introduction to APIs",
        description: "What is an API? How does the internet work? A complete beginner's guide to client-server communication, HTTP protocols, JSON data format, and consuming public APIs.",
        department: "APIs", level: "beginner", price: 0,
        thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80",
        totalDuration: 120,
    },
    {
        title: "API Gateway & Rate Limiting",
        description: "Configure Kong, AWS API Gateway, and NGINX as API gateways. Rate limiting, throttling, load balancing, auth plugins, and monitoring analytics dashboards.",
        department: "APIs", level: "advanced", price: 85,
        thumbnail: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80",
        totalDuration: 320,
    },
    {
        title: "gRPC & Protocol Buffers",
        description: "High-performance RPC with gRPC. Unary, server-streaming, and bidirectional streaming with Protocol Buffers. Language-agnostic service contracts and performance benchmarks.",
        department: "APIs", level: "advanced", price: 79,
        thumbnail: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=600&q=80",
        totalDuration: 280,
    },
    {
        title: "Third-Party API Integration",
        description: "Integrate Stripe payments, Twilio SMS, SendGrid email, Google Maps, OpenAI GPT-4, and Cloudinary. Handle webhooks, retries, idempotency, and API versioning.",
        department: "APIs", level: "intermediate", price: 55,
        thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80",
        totalDuration: 380,
    },
];

// ─── Main ────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/E-Learning-System";

async function main() {
    console.log("\n🌱  FullStack Academy — Course Seeder");
    console.log("━".repeat(50));
    console.log(`📡  Connecting to: ${MONGO_URI}`);

    await mongoose.connect(MONGO_URI);
    console.log("✅  MongoDB connected\n");

    // Find an admin or any user to assign as instructor
    let instructor = await User.findOne({ role: "admin" });
    if (!instructor) instructor = await User.findOne({});

    if (!instructor) {
        console.error("❌  No user found in database. Please register at least one user first.");
        process.exit(1);
    }

    console.log(`👤  Using instructor: ${instructor.name || instructor.email} (${instructor._id})`);

    // Delete existing published courses
    const { deletedCount } = await Course.deleteMany({ status: "published" });
    console.log(`🗑️   Removed ${deletedCount} old published courses`);

    // Prepare records
    const toInsert = coursesData.map((c) => ({
        ...c,
        status: "published",
        instructorId:   instructor._id,
        instructorName: rand(instructors),
        totalLessons:   lessons(),
    }));

    // Insert
    const inserted = await Course.insertMany(toInsert);
    console.log(`\n✅  Inserted ${inserted.length} courses:\n`);

    // Summary table
    const summary = {};
    inserted.forEach((c) => {
        if (!summary[c.department]) summary[c.department] = { total: 0, free: 0, paid: 0 };
        summary[c.department].total++;
        c.price === 0 ? summary[c.department].free++ : summary[c.department].paid++;
    });

    Object.entries(summary).forEach(([dept, stats]) => {
        console.log(`   📚  ${dept.padEnd(12)} — ${stats.total} courses  (${stats.free} free, ${stats.paid} paid)`);
    });

    const totalFree = inserted.filter(c => c.price === 0).length;
    const totalPaid = inserted.filter(c => c.price > 0).length;
    console.log(`\n   Total: ${inserted.length} courses | Free: ${totalFree} | Paid: ${totalPaid}`);
    console.log("\n🎉  Seed complete! Your courses are now live in MongoDB.\n");

    await mongoose.disconnect();
    process.exit(0);
}

main().catch((err) => {
    console.error("❌  Seed failed:", err.message);
    process.exit(1);
});

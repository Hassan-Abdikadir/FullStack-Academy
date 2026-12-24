import Course from "../models/Course.js";
import User from "../models/User.js";
import Lesson from "../models/Lesson.js";
import { generateProfessionalLessons } from "../utils/lessonGenerator.js";
import { courseSyllabuses } from "../data/courseSyllabuses.js";

const instructors = ["Hassan Abdikadir", "Mohamoud Ahmed"];
const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const coursesData = [
    // ══════════════════════════════════
    // FRONTEND — 10 courses
    // ══════════════════════════════════
    {
        title: "HTML & CSS Fundamentals",
        description: "Master the building blocks of the web. Learn semantic HTML5, modern CSS3, flexbox, grid, and responsive design from scratch. Build beautiful, accessible web pages.",
        department: "Frontend",
        level: "beginner",
        price: 0,
        thumbnail: "https://images.unsplash.com/photo-1621839673705-6617adf9e890?w=600&q=80",
        totalDuration: 420,
        status: "published",
    },
    {
        title: "JavaScript Programming",
        description: "Take a deep dive into JavaScript — the language of the web. DOM manipulation, ES6+, async/await, closures, and real-world projects that build your portfolio.",
        department: "Frontend",
        level: "beginner",
        price: 49,
        thumbnail: "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=600&q=80",
        totalDuration: 600,
        status: "published",
    },
    {
        title: "React.js Development",
        description: "Build powerful SPAs using React 18. Covers components, hooks, context API, Redux Toolkit, React Query, and integrating with REST APIs and GraphQL.",
        department: "Frontend",
        level: "intermediate",
        price: 79,
        thumbnail: "https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=600&q=80",
        totalDuration: 720,
        status: "published",
    },
    {
        title: "Next.js 14 Framework",
        description: "Full-stack React framework with Server Components, SSR, SSG, API Routes, and App Router. Build production-grade, SEO-optimized applications at scale.",
        department: "Frontend",
        level: "intermediate",
        price: 89,
        thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80",
        totalDuration: 660,
        status: "published",
    },
    {
        title: "TypeScript for Frontend Developers",
        description: "Level up your JavaScript with TypeScript — static typing, interfaces, generics, utility types, and strict type-safe React applications.",
        department: "Frontend",
        level: "intermediate",
        price: 59,
        thumbnail: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=600&q=80",
        totalDuration: 480,
        status: "published",
    },
    {
        title: "Tailwind CSS Mastery",
        description: "Design stunning UI at speed with Tailwind CSS utility classes. Build responsive layouts, dark modes, and component libraries without writing custom CSS.",
        department: "Frontend",
        level: "beginner",
        price: 39,
        thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80",
        totalDuration: 360,
        status: "published",
    },
    {
        title: "Vue.js 3 & Composition API",
        description: "Master Vue.js 3 from scratch. Composition API, Pinia state management, Vue Router 4, and building real-world applications with the Vue ecosystem.",
        department: "Frontend",
        level: "beginner",
        price: 0,
        thumbnail: "https://images.unsplash.com/photo-1581276879432-15e50529f34b?w=600&q=80",
        totalDuration: 300,
        status: "published",
    },
    {
        title: "Web Accessibility (a11y)",
        description: "Make the web usable for everyone. Learn ARIA roles, screen-reader testing, keyboard navigation, color contrast, and WCAG 2.1 compliance standards.",
        department: "Frontend",
        level: "intermediate",
        price: 0,
        thumbnail: "https://images.unsplash.com/photo-1551033406-611cf9a28f67?w=600&q=80",
        totalDuration: 240,
        status: "published",
    },
    {
        title: "Svelte & SvelteKit",
        description: "Build incredibly fast, low-overhead web applications using Svelte — the disappearing framework. Reactive declarations, stores, animations, and SvelteKit routing.",
        department: "Frontend",
        level: "advanced",
        price: 65,
        thumbnail: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=600&q=80",
        totalDuration: 400,
        status: "published",
    },
    {
        title: "Frontend Performance Engineering",
        description: "Optimize for speed, Core Web Vitals, and 100/100 Lighthouse scores. Lazy loading, code-splitting, image optimization, CDN strategies, and service workers.",
        department: "Frontend",
        level: "advanced",
        price: 85,
        thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80",
        totalDuration: 380,
        status: "published",
    },

    // ══════════════════════════════════
    // BACKEND — 10 courses
    // ══════════════════════════════════
    {
        title: "Node.js & Express Mastery",
        description: "Build fast, scalable RESTful APIs with Node.js and Express. Covers routing, middleware, JWT authentication, file uploads, and database integration.",
        department: "Backend",
        level: "intermediate",
        price: 79,
        thumbnail: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&q=80",
        totalDuration: 600,
        status: "published",
    },
    {
        title: "Python Backend Development",
        description: "Server-side programming with Python. Learn Flask, FastAPI, SQLAlchemy ORM, JWT authentication, async endpoints, and REST API design principles.",
        department: "Backend",
        level: "beginner",
        price: 0,
        thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&q=80",
        totalDuration: 540,
        status: "published",
    },
    {
        title: "Django REST Framework",
        description: "Rapid web development with Django. Models, Views, Serializers, JWT with Django REST Framework, Celery task queues, and production deployment on AWS.",
        department: "Backend",
        level: "intermediate",
        price: 85,
        thumbnail: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=600&q=80",
        totalDuration: 660,
        status: "published",
    },
    {
        title: "Java Spring Boot",
        description: "Enterprise-grade backend development with Spring Boot. Dependency injection, Spring Data JPA, Spring Security 6, microservices, and Docker deployment.",
        department: "Backend",
        level: "advanced",
        price: 99,
        thumbnail: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&q=80",
        totalDuration: 720,
        status: "published",
    },
    {
        title: "ASP.NET Core & C#",
        description: "Build enterprise-grade scalable web APIs with ASP.NET Core 8. MVC pattern, Entity Framework Core, Identity, SignalR, and Azure cloud deployment.",
        department: "Backend",
        level: "advanced",
        price: 99,
        thumbnail: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&q=80",
        totalDuration: 700,
        status: "published",
    },
    {
        title: "PHP Laravel Development",
        description: "Modern PHP development with Laravel 11. Eloquent ORM, Blade templates, queues, broadcasting with Pusher, Sanctum auth, and comprehensive testing.",
        department: "Backend",
        level: "intermediate",
        price: 75,
        thumbnail: "https://images.unsplash.com/photo-1542903660-eedba2cda473?w=600&q=80",
        totalDuration: 580,
        status: "published",
    },
    {
        title: "Go (Golang) for Web Services",
        description: "Learn Google's Go language. Goroutines, channels, excellent concurrency model, incredibly fast execution, and building high-performance microservices.",
        department: "Backend",
        level: "intermediate",
        price: 55,
        thumbnail: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=600&q=80",
        totalDuration: 420,
        status: "published",
    },
    {
        title: "Ruby on Rails Crash Course",
        description: "Build a full web application in days instead of weeks. Convention over configuration, Active Record, Turbo, Hotwire, and deploying to Render or Railway.",
        department: "Backend",
        level: "beginner",
        price: 0,
        thumbnail: "https://images.unsplash.com/photo-1580894732444-8ecbef79bd14?w=600&q=80",
        totalDuration: 280,
        status: "published",
    },
    {
        title: "Backend Security Engineering",
        description: "Harden your backend against attacks. SQL injection prevention, XSS, CSRF, rate limiting, encryption at rest, secrets management, and penetration testing basics.",
        department: "Backend",
        level: "advanced",
        price: 95,
        thumbnail: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=80",
        totalDuration: 500,
        status: "published",
    },
    {
        title: "Serverless & Cloud Functions",
        description: "Build and deploy serverless applications on AWS Lambda, Vercel Functions, and Cloudflare Workers. Event-driven architecture, cold starts, and cost optimization.",
        department: "Backend",
        level: "intermediate",
        price: 69,
        thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80",
        totalDuration: 350,
        status: "published",
    },

    // ══════════════════════════════════
    // DATABASES — 10 courses
    // ══════════════════════════════════
    {
        title: "MongoDB Database Development",
        description: "Master NoSQL development with MongoDB. Schemas, aggregation pipelines, indexing strategies, Atlas cloud, change streams, and Mongoose ODM integration.",
        department: "Databases",
        level: "beginner",
        price: 0,
        thumbnail: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&q=80",
        totalDuration: 420,
        status: "published",
    },
    {
        title: "MySQL Database Mastery",
        description: "Relational database design with MySQL 8. SQL queries, complex joins, stored procedures, transactions, views, triggers, and query optimization techniques.",
        department: "Databases",
        level: "beginner",
        price: 49,
        thumbnail: "https://images.unsplash.com/photo-1489875347897-49f64b51c1f8?w=600&q=80",
        totalDuration: 480,
        status: "published",
    },
    {
        title: "PostgreSQL Advanced Queries",
        description: "Advanced relational database with PostgreSQL 16. Complex queries, CTEs, window functions, JSONB, partitioning, full-text search, and performance tuning.",
        department: "Databases",
        level: "advanced",
        price: 79,
        thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80",
        totalDuration: 500,
        status: "published",
    },
    {
        title: "Database Design & Normalization",
        description: "Learn to design clean, efficient databases. ER diagrams, normalization (1NF–BCNF), entity relationships, schema patterns, and avoiding common design pitfalls.",
        department: "Databases",
        level: "intermediate",
        price: 55,
        thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80",
        totalDuration: 360,
        status: "published",
    },
    {
        title: "NoSQL Database Systems",
        description: "Explore the world of NoSQL databases — Redis, Apache Cassandra, DynamoDB, and MongoDB. Architecture differences, use cases, and horizontal scaling strategies.",
        department: "Databases",
        level: "intermediate",
        price: 69,
        thumbnail: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80",
        totalDuration: 440,
        status: "published",
    },
    {
        title: "Redis Caching & Pub/Sub",
        description: "Speed up your applications with Redis for caching, session management, queues, and pub/sub messaging. Patterns, eviction policies, and Redis Cluster setup.",
        department: "Databases",
        level: "advanced",
        price: 0,
        thumbnail: "https://images.unsplash.com/photo-1550439062-609e1531270e?w=600&q=80",
        totalDuration: 200,
        status: "published",
    },
    {
        title: "Introduction to SQL",
        description: "A complete beginner's guide to Structured Query Language. SELECT, INSERT, UPDATE, DELETE, filtering, sorting, grouping, and joining tables with real exercises.",
        department: "Databases",
        level: "beginner",
        price: 0,
        thumbnail: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=600&q=80",
        totalDuration: 180,
        status: "published",
    },
    {
        title: "Database Performance & Indexing",
        description: "Identify and eliminate slow queries. B-tree vs. hash indexes, query execution plans, EXPLAIN ANALYZE, connection pooling, and monitoring with pg_stat_statements.",
        department: "Databases",
        level: "advanced",
        price: 75,
        thumbnail: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&q=80",
        totalDuration: 300,
        status: "published",
    },
    {
        title: "Firebase & Firestore",
        description: "Build real-time apps fast with Google Firebase. Firestore security rules, real-time listeners, Cloud Functions, Firebase Auth, and Hosting deployment.",
        department: "Databases",
        level: "intermediate",
        price: 45,
        thumbnail: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80",
        totalDuration: 260,
        status: "published",
    },
    {
        title: "Database Migrations & DevOps",
        description: "Version-control your database schema. Flyway, Liquibase, Prisma Migrate, CI/CD integration, zero-downtime migrations, and disaster recovery strategies.",
        department: "Databases",
        level: "intermediate",
        price: 60,
        thumbnail: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&q=80",
        totalDuration: 220,
        status: "published",
    },

    // ══════════════════════════════════
    // APIs — 10 courses
    // ══════════════════════════════════
    {
        title: "REST API Design & Development",
        description: "Design and build RESTful APIs following industry standards. HTTP methods, status codes, versioning, pagination, HATEOAS, and Swagger/OpenAPI documentation.",
        department: "APIs",
        level: "intermediate",
        price: 69,
        thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
        totalDuration: 480,
        status: "published",
    },
    {
        title: "GraphQL APIs with Apollo",
        description: "Move beyond REST with GraphQL. Queries, mutations, subscriptions, custom resolvers, DataLoader for N+1 prevention, and Apollo Server + Client integration.",
        department: "APIs",
        level: "intermediate",
        price: 79,
        thumbnail: "https://images.unsplash.com/photo-1562577309-4932fdd64cd1?w=600&q=80",
        totalDuration: 520,
        status: "published",
    },
    {
        title: "API Security & OAuth 2.0",
        description: "Secure your APIs with JWT, OAuth 2.0 flows, API keys, rate limiting, CORS, HTTPS enforcement, and OWASP API Security Top 10 best practices.",
        department: "APIs",
        level: "advanced",
        price: 89,
        thumbnail: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=80",
        totalDuration: 560,
        status: "published",
    },
    {
        title: "Microservices Architecture",
        description: "Break monoliths into scalable microservices. gRPC, message brokers (Kafka, RabbitMQ), Docker, Kubernetes, API gateways, and distributed tracing.",
        department: "APIs",
        level: "advanced",
        price: 109,
        thumbnail: "https://images.unsplash.com/photo-1571786256017-aee7a0c009b6?w=600&q=80",
        totalDuration: 700,
        status: "published",
    },
    {
        title: "API Testing with Postman",
        description: "Test APIs like a pro using Postman. Collections, environments, automated test scripts with Chai, Newman CLI, mock servers, and CI/CD pipeline integration.",
        department: "APIs",
        level: "beginner",
        price: 0,
        thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80",
        totalDuration: 300,
        status: "published",
    },
    {
        title: "WebSockets & Real-Time APIs",
        description: "Build live chat, collaborative tools, and real-time notifications using WebSockets and Socket.io. Rooms, namespaces, scaling with Redis adapter, and auth.",
        department: "APIs",
        level: "intermediate",
        price: 49,
        thumbnail: "https://images.unsplash.com/photo-1534972195531-d756b9bfa9f2?w=600&q=80",
        totalDuration: 360,
        status: "published",
    },
    {
        title: "Introduction to APIs",
        description: "What is an API? How does the internet work? A complete beginner's guide to client-server communication, HTTP, JSON, and consuming public APIs.",
        department: "APIs",
        level: "beginner",
        price: 0,
        thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80",
        totalDuration: 120,
        status: "published",
    },
    {
        title: "API Gateway & Rate Limiting",
        description: "Configure and deploy API gateways (Kong, AWS API Gateway, NGINX). Rate limiting, throttling, load balancing, authentication plugins, and analytics dashboards.",
        department: "APIs",
        level: "advanced",
        price: 85,
        thumbnail: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80",
        totalDuration: 320,
        status: "published",
    },
    {
        title: "gRPC & Protocol Buffers",
        description: "High-performance RPC with gRPC and Protocol Buffers. Unary, server-streaming, client-streaming, and bidirectional streaming patterns with language-agnostic contracts.",
        department: "APIs",
        level: "advanced",
        price: 79,
        thumbnail: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=600&q=80",
        totalDuration: 280,
        status: "published",
    },
    {
        title: "Third-Party API Integration",
        description: "Integrate popular APIs: Stripe payments, Twilio SMS, SendGrid email, Google Maps, OpenAI, and Cloudinary. Handle webhooks, retries, and API versioning gracefully.",
        department: "APIs",
        level: "intermediate",
        price: 55,
        thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80",
        totalDuration: 380,
        status: "published",
    },
];

// @desc    Seed initial courses into the database
// @route   POST /api/seed/courses
// @access  Private (Admin)
export const seedCourses = async (req, res) => {
    try {
        // Find or create a system admin user to be the instructor
        let admin = await User.findOne({ role: "admin" });
        if (!admin) {
            admin = await User.findOne({});
        }
        if (!admin) {
            return res.status(400).json({ 
                message: "No user found in database. Please create a user first." 
            });
        }

        // Delete existing published courses
        const deleted = await Course.deleteMany({ status: "published" });

        // Assign random instructor and insert
        const toInsert = coursesData.map((c) => ({
            ...c,
            instructorId: admin._id,
            instructorName: getRandom(instructors),
            totalLessons: courseSyllabuses[c.title] ? courseSyllabuses[c.title].length : 10,
        }));

        const inserted = await Course.insertMany(toInsert);

        // Delete existing lessons and insert structured professional lessons for the new courses
        const deletedLessons = await Lesson.deleteMany({});
        let lessonsToInsert = [];
        inserted.forEach((c) => {
            const courseLessons = generateProfessionalLessons(c._id, c.title, c.department, c.totalLessons);
            lessonsToInsert = lessonsToInsert.concat(courseLessons);
        });
        await Lesson.insertMany(lessonsToInsert);

        // Group summary by department
        const summary = {};
        inserted.forEach(c => {
            summary[c.department] = (summary[c.department] || 0) + 1;
        });

        res.status(201).json({
            success: true,
            message: `Successfully seeded ${inserted.length} courses across ${Object.keys(summary).length} departments.`,
            count: inserted.length,
            deleted: deleted.deletedCount,
            summary,
        });
    } catch (error) {
        console.error("Seed error:", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

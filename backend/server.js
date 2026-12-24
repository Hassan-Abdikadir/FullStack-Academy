/**
 * ============================================================
 *  FullStack Academy — Backend Server
 *  Copyright (c) 2026 Hassan Abdikadir. All rights reserved.
 *  Author:    Hassan Abdikadir
 *  Platform:  FullStack Academy v2.1.0
 *  Location:  Hargeisa, Somaliland
 *  License:   Proprietary — Unauthorized use is prohibited.
 * ============================================================
 */

const startTime = Date.now();

// Import
import express from 'express';
import cors from 'cors';
import chalk from 'chalk';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import { rateLimit } from 'express-rate-limit';
import { config } from './config/config.js';
import ConnectDB from './config/db.js';

// Global uncaught exception handler
process.on('uncaughtException', (err) => {
    console.error(chalk.red.bold('UNCAUGHT EXCEPTION! 💥 Shutting down...'));
    console.error(err.name, err.message, err.stack);
    process.exit(1);
});

// Route Imports
import authRoutes from './routes/authRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import lessonRoutes from './routes/lessonRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import certificateRoutes from './routes/certificateRoutes.js';
import enrollmentRoutes from './routes/enrollmentRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import scoreRoutes from './routes/scoreRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import seedRoutes from './routes/seedRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import userRoutes from './routes/userRoutes.js';
import liveSessionRoutes from './routes/liveSessionRoutes.js';
import promotionRoutes from './routes/promotionRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import gamificationRoutes from './routes/gamificationRoutes.js';
import submissionRoutes from './routes/submissionRoutes.js';
import instructorRoutes from './routes/instructorRoutes.js';
import recycleBinRoutes from './routes/recycleBinRoutes.js';
import webAuthnRoutes from './routes/webAuthnRoutes.js';
import backupRoutes from './routes/backupRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import flashcardRoutes from './routes/flashcardRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import studyRoomRoutes from './routes/studyRoomRoutes.js';
import mockInterviewRoutes from './routes/mockInterviewRoutes.js';
import calendarRoutes from './routes/calendarRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import auditRoutes from './routes/auditRoutes.js';
import twoFactorRoutes from './routes/twoFactorRoutes.js';
import { stripeWebhook } from './controllers/paymentController.js';

import { Server } from 'socket.io';
import http from 'http';

// Creating App
// Body parsers - JSON must be AFTER raw webhook (moved down slightly)
const app = express();
const httpServer = http.createServer(app);

// Security Headers
app.use(helmet());

// Rate Limiting
const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 5000, // Kordhiyay si uusan user-ka u block-garayn marka uu shaqo badan wado
	standardHeaders: true, 
	legacyHeaders: false, 
    message: { message: "Too many requests from this IP, please try again after 15 minutes" }
});

// Apply rate limiter to all api routes
app.use('/api', limiter);

// Strict Auth Rate Limiting for security against brute force
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many authentication attempts from this IP, please try again after 15 minutes" }
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/2fa', authLimiter);

const io = new Server(httpServer, {
    cors: {
        origin: [process.env.CLIENT_URL, 'http://localhost:3000', 'http://localhost:5173'].filter(Boolean),
        credentials: true,
    }
});

// Attach IO to request for use in controllers
app.use((req, res, next) => {
    req.io = io;
    next();
});

app.use(cors({
    origin: [process.env.CLIENT_URL, 'http://localhost:3000', 'http://localhost:5173'].filter(Boolean),
    credentials: true,
}));

// Connect To Database
ConnectDB();

// Base Route
app.get('/api', (req, res) => {
    res.json({ message: "Welcome to the FullStack Academy API" });
});

// Socket logic
io.on('connection', (socket) => {

    // Join a specific chat room
    socket.on('join_chat', (chatId) => {
        socket.join(chatId);
    });

    // Leave a chat room (when switching conversations)
    socket.on('leave_chat', (chatId) => {
        socket.leave(chatId);
    });

    // Join personal notification room
    socket.on('setup_user', (userId) => {
        socket.join(`user_${userId}`);
    });

    // Typing indicators
    socket.on('typing_start', ({ chatId, userId, name }) => {
        socket.to(chatId).emit('user_typing', { userId, name });
    });

    socket.on('typing_stop', ({ chatId, userId }) => {
        socket.to(chatId).emit('user_stopped_typing', { userId });
    });

    socket.on('disconnect', () => {
        // handled silently
    });
});

// Stripe Webhook - MUST be before express.json()
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

// Body parsers - JSON must be AFTER raw webhook
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Express 5.x workaround for express-mongo-sanitize
app.use((req, res, next) => {
    ['query', 'params', 'body', 'headers'].forEach((key) => {
        if (req[key]) {
            Object.defineProperty(req, key, {
                value: req[key],
                writable: true,
                enumerable: true,
                configurable: true
            });
        }
    });
    next();
});

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// Auth Routes
app.use('/api/auth', authRoutes);
app.use('/api/auth/2fa', twoFactorRoutes);
app.use('/api/admin/audit-logs', auditRoutes);

// Feature Routes
app.use('/api/courses', courseRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/scores', scoreRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/seed', seedRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/live-sessions', liveSessionRoutes);
app.use('/api/promotions', promotionRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/instructors', instructorRoutes);
app.use('/api/recycle-bin', recycleBinRoutes);
app.use('/api/webauthn', webAuthnRoutes);
app.use('/api/admin/backup', backupRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/flashcards', flashcardRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/study-rooms', studyRoomRoutes);
app.use('/api/ai/mock-interviews', mockInterviewRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/categories', categoryRoutes);

// Error Handler - MUST be after all routes
import errorHandler from './middleware/errorMiddleware.js';
app.use(errorHandler);

// Creating Port
const PORT = config.PORT || 5000;

// Listening On Port
const server = httpServer.listen(PORT, () => {
    console.clear();
    console.log(`
${chalk.gray('┌─')} ${chalk.cyan.bold('FULLSTACK ACADEMY')} ${chalk.gray('────────────────┐')}

  ${chalk.green('✓')} ${chalk.white('Frontend     Running')}
  ${chalk.green('✓')} ${chalk.white('Backend      Running')}
  ${chalk.green('✓')} ${chalk.white('MongoDB      Connected')}

  ${chalk.yellow('🚀')} ${chalk.white('All systems operational')}
  ${chalk.gray('→')} ${chalk.cyan('http://localhost:3000')}

${chalk.gray('└────────────────────────────────────┘')}
`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(chalk.red.bold(`\n❌ PORT ${PORT} IS ALREADY IN USE!`));
        console.error(chalk.yellow(`Another server process is already running on port ${PORT}. Close it or restart.`));
        process.exit(1);
    }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error(chalk.red.bold('UNHANDLED REJECTION! 💥 Shutting down...'));
    console.error(err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});

// Handle SIGTERM (e.g. from hosting providers)
process.on('SIGTERM', () => {
    console.log(chalk.yellow.bold('👋 SIGTERM RECEIVED. Shutting down gracefully'));
    server.close(() => {
        console.log(chalk.yellow.bold('💥 Process terminated!'));
    });
});

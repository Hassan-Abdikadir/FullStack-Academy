import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE });

// Auto-attach JWT token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Auto-logout on 401
api.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(err);
    }
);

// ── Auth ────────────────────────────────────────────────────────
export const authAPI = {
    login: (d) => api.post('/auth/login', d),
    signup: (d) => api.post('/auth/signup', d),
    google: (d) => api.post('/auth/google', d),
    microsoft: (d) => api.post('/auth/microsoft', d),
    github: (d) => api.post('/auth/github', d),
    forgotPassword: (d) => api.post('/auth/forgot-password', d),
    verifyOTP: (d) => api.post('/auth/verify-otp', d),
    verifyMFA: (d) => api.post('/auth/verify-mfa', d),
    requestMagicLink: (d) => api.post('/auth/magic-link', d),
    verifyMagicLink: (d) => api.post('/auth/magic-verify', d),
    faceLogin: (d) => api.post('/auth/face-login', d),
    recoveryLogin: (d) => api.post('/auth/recovery-login', d),
    verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
    resetPassword: (d) => api.put(`/auth/reset-password`, d),
    // Session Management
    getSessions: () => api.get('/auth/sessions'),
    revokeSession: (id) => api.delete(`/auth/sessions/${id}`),
};

// ── Users ────────────────────────────────────────────────────────
export const usersAPI = {
    getProfile: () => api.get('/users/profile'),
    updateProfile: (d) => api.put('/users/profile', d),
    updatePreferences: (d) => api.put('/users/preferences', d),
    changePassword: (d) => api.put('/users/password', d),
    deleteAccount: () => api.delete('/users/account'),
    // Security
    getSecurity: () => api.get('/users/security'),
    toggle2FA: () => api.put('/users/2fa'),
    revokeSession: (id) => api.delete(`/users/sessions/${id}`),
    revokeAllSessions: () => api.delete('/users/sessions/all'),
    // Goals
    getGoals: () => api.get('/users/goals'),
    addGoal: (d) => api.post('/users/goals', d),
    updateGoal: (id, d) => api.put(`/users/goals/${id}`, d),
    deleteGoal: (id) => api.delete(`/users/goals/${id}`),
    getDashboardStats: () => api.get('/users/dashboard-stats'),
    becomeInstructor: () => api.post('/users/become-instructor'),
    // Wishlist
    getWishlist: () => api.get('/users/wishlist'),
    addToWishlist: (courseId) => api.post(`/users/wishlist/${courseId}`),
    removeFromWishlist: (courseId) => api.delete(`/users/wishlist/${courseId}`),
};

// ── Courses ───────────────────────────────────────────────────────
export const coursesAPI = {
    getAll: (params) => api.get('/courses', { params }),
    getAllCourses: (params) => api.get('/courses', { params }),
    getById: (id) => api.get(`/courses/${id}`),
    getMyCourses: () => api.get('/courses/my-courses'),
    create: (d) => api.post('/courses', d),
    update: (id, d) => api.put(`/courses/${id}`, d),
    delete: (id) => api.delete(`/courses/${id}`),
};

// ── Instructors ───────────────────────────────────────────────────
export const instructorsAPI = {
    getAll: () => api.get('/instructors')
};


// ── Scores ────────────────────────────────────────────────────────
export const scoresAPI = {
    getMy: () => api.get('/scores/my'),
    submit: (d) => api.post('/scores', d),
    getByQuiz: (quizId) => api.get(`/scores/quiz/${quizId}`),
};

// ── Certificates ──────────────────────────────────────────────────
export const certificatesAPI = {
    getMy: () => api.get('/certificates/my'),
    getMyCertificates: () => api.get('/certificates/my'),
    getById: (id) => api.get(`/certificates/${id}`),
    getCertificateById: (id) => api.get(`/certificates/${id}`),
    verifyCertificate: (id) => api.get(`/certificates/verify/${id}`),
    download: (id) => api.get(`/certificates/${id}/download`, { responseType: 'blob' }),
};

// ── Payments ──────────────────────────────────────────────────────
export const paymentsAPI = {
    getMy: () => api.get('/payments/my'),
    getAll: () => api.get('/payments'),
    createCheckoutSession: (courseId) => api.post('/payments/create-checkout-session', { courseId }),
    processDirectCheckout: (data) => api.post('/payments/direct-checkout', data),
};

// ── Notifications ─────────────────────────────────────────────────
export const notificationsAPI = {
    getMy: () => api.get('/notifications/my'),
    getUnread: () => api.get('/notifications/unread-count'),
    markRead: (id) => api.put(`/notifications/${id}/read`),
    markAllRead: () => api.put('/notifications/mark-all-read'),
    delete: (id) => api.delete(`/notifications/${id}`),
    sendBroadcast: (d) => api.post('/notifications/broadcast', d),
};

// ── Admin ─────────────────────────────────────────────────────────
export const adminAPI = {
    getGlobalStats: () => api.get('/admin/global-stats'),
    getTelemetry: () => api.get('/admin/telemetry'),
    getStats: () => api.get('/admin/stats'),
    getUsers: () => api.get('/admin/users'),
    getCourses: () => api.get('/admin/courses'),
    getPayments: () => api.get('/admin/payments'),
    getReviews: () => api.get('/admin/reviews'),
    getCertificates: () => api.get('/admin/certificates'),
    getContacts: () => api.get('/contacts'),
    getSettings: () => api.get('/admin/settings'),
    updateSettings: (d) => api.put('/admin/settings', d),
    getLogs: () => api.get('/admin/logs'),
    downloadReport: (type) => api.get(`/admin/reports/csv?type=${type}`, { responseType: 'blob' }),
    createNotification: (d) => api.post('/notifications', d),
    broadcastNotification: (d) => api.post('/admin/notifications/broadcast', d),
    getBroadcasts: () => api.get('/admin/notifications/broadcasts'),
    replyTicket: (id, d) => api.post(`/admin/tickets/${id}/reply`, d),
    updateUser: (id, d) => api.put(`/admin/users/${id}`, d),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
    updateCourse: (id, d) => api.put(`/admin/courses/${id}`, d),
    deleteCourse: (id) => api.delete(`/admin/courses/${id}`),
    getAllPayouts: () => api.get('/payments/admin/payouts'),
    updatePayoutStatus: (id, d) => api.put(`/payments/admin/payouts/${id}`, d),
};

export const backupAPI = {
    getStats: () => api.get('/admin/backup/stats'),
    createBackup: (collections) => api.post('/admin/backup/export', { collections }),
    inspectBackup: (backup) => api.post('/admin/backup/inspect', { backup }),
    restoreBackup: (backup, mode, selectedCollections) => api.post('/admin/backup/restore', { backup, mode, selectedCollections }),
    updateSettings: (d) => api.put('/admin/backup/settings', d),
};

export const enrollmentsAPI = {
    getMy: () => api.get('/enrollments/my'),
    getById: (id) => api.get(`/enrollments/${id}`),
    getCourseStudents: (courseId) => api.get(`/enrollments/course/${courseId}`),
    enroll: (courseId) => api.post('/enrollments', { courseId }),
    updateProgress: (d) => api.put('/enrollments/progress', d),
};

// ── Blogs ─────────────────────────────────────────────────────────
export const blogAPI = {
    getAll: (params) => api.get('/blogs', { params }),
    getFeatured: () => api.get('/blogs/featured'),
    getPopular: () => api.get('/blogs/popular'),
    getBySlug: (slug) => api.get(`/blogs/${slug}`),
    incrementViews: (id) => api.patch(`/blogs/${id}/view`),
    like: (id) => api.patch(`/blogs/${id}/like`),
};

// ── Newsletter ────────────────────────────────────────────────────
export const newsletterAPI = {
    subscribe: (d) => api.post('/newsletter', d),
};

export const contactAPI = {
    submitForm: (data) => api.post('/contacts', data),
};

export const contentAPI = {
    getSections: (courseId) => api.get(`/courses/${courseId}/sections`),
    addSection: (courseId, data) => api.post(`/courses/${courseId}/sections`, data),
    deleteSection: (courseId, sectionId) => api.delete(`/courses/${courseId}/sections/${sectionId}`),
};


export const instructorAPI = {
    getDashboardStats: () => api.get('/users/instructor-stats'),
    getEarnings: () => api.get('/payments/instructor/earnings'),
    requestPayout: (d) => api.post('/payments/payouts', d),
    getMyPayouts: () => api.get('/payments/payouts/my'),
    getQuizzes: (courseId) => api.get(`/quizzes/course/${courseId}`),
    createQuiz: (data) => api.post('/quizzes', data),
    updateQuiz: (id, data) => api.put(`/quizzes/${id}`, data),
    deleteQuiz: (id) => api.delete(`/quizzes/${id}`),
    getAssignments: (courseId) => api.get(`/assignments/course/${courseId}`),
    createAssignment: (data) => api.post('/assignments', data),
    updateAssignment: (id, data) => api.put(`/assignments/${id}`, data),
    deleteAssignment: (id) => api.delete(`/assignments/${id}`),
    // Office Hours / Mentorship
    getOfficeHours: () => api.get('/instructors/office-hours'),
    createOfficeSlot: (d) => api.post('/instructors/office-hours', d),
    updateOfficeSlot: (id, d) => api.put(`/instructors/office-hours/${id}`, d),
    // Resource Library
    getResources: () => api.get('/instructors/resources'),
    createResource: (d) => api.post('/instructors/resources', d),
    deleteResource: (id) => api.delete(`/instructors/resources/${id}`),
    // Question Bank
    getQuestions: () => api.get('/instructors/question-bank'),
    createQuestion: (d) => api.post('/instructors/question-bank', d),
    deleteQuestion: (id) => api.delete(`/instructors/question-bank/${id}`),
};

// ── Comments ──────────────────────────────────────────────────────
export const commentsAPI = {
    getByBlog: (blogId) => api.get(`/comments/${blogId}`),
    add: (d) => api.post('/comments', d),
    reply: (id, d) => api.post(`/comments/${id}/reply`, d),
};

// ── Lessons ───────────────────────────────────────────────────────
export const lessonsAPI = {
    getByCourse: (courseId) => api.get(`/lessons/course/${courseId}`),
    create: (d) => api.post('/lessons', d),
    update: (id, d) => api.put(`/lessons/${id}`, d),
    delete: (id) => api.delete(`/lessons/${id}`),
};

// ── Quizzes & Assignments ──────────────────────────────────────────
export const quizzesAPI = {
    getByCourse: (courseId) => api.get(`/quizzes/course/${courseId}`),
    create: (d) => api.post('/quizzes', d),
    update: (id, d) => api.put(`/quizzes/${id}`, d),
    delete: (id) => api.delete(`/quizzes/${id}`),
};
export const assignmentsAPI = {
    getByCourse: (courseId) => api.get(`/assignments/course/${courseId}`),
    create: (d) => api.post('/assignments', d),
    update: (id, d) => api.put(`/assignments/${id}`, d),
    delete: (id) => api.delete(`/assignments/${id}`),
};

// ── Reviews ───────────────────────────────────────────────────────
export const reviewsAPI = {
    getByCourse: (courseId) => api.get(`/reviews/course/${courseId}`),
};

// ── Submissions ───────────────────────────────────────────────────
export const submissionsAPI = {
    submit: (d) => api.post('/submissions', d),
    getForCourse: (courseId) => api.get(`/submissions/my-submissions/${courseId}`),
    getForAssignment: (assignmentId) => api.get(`/submissions/assignment/${assignmentId}`),
    grade: (id, d) => api.put(`/submissions/${id}/grade`, d),
    getById: (id) => api.get(`/submissions/${id}`),
};

// ── 2026 Features ─────────────────────────────────────────────────
export const liveSessionsAPI = {
    getMy: () => api.get('/live-sessions/my'),
    create: (d) => api.post('/live-sessions', d),
    update: (id, d) => api.put(`/live-sessions/${id}`, d),
    delete: (id) => api.delete(`/live-sessions/${id}`),
};

export const promotionsAPI = {
    getAll: () => api.get('/promotions'),
    getMy: () => api.get('/promotions/my'),
    create: (d) => api.post('/promotions', d),
    delete: (id) => api.delete(`/promotions/${id}`),
};

// ── Gamification ──────────────────────────────────────────────────
export const gamificationAPI = {
    getMyXP: () => api.get('/gamification/xp'),
    getLeaderboard: () => api.get('/gamification/leaderboard'),
    recordActivity: (activityType) => api.post('/gamification/activity', { activityType }),
};

export const messagesAPI = {
    getConversations: () => api.get('/messages/conversations'),
    getMessages: (chatId) => api.get(`/messages/${chatId}`),
    sendMessage: (d) => api.post('/messages', d),
    markRead: (chatId) => api.put(`/messages/${chatId}/read`),
    markAsRead: (chatId) => api.put(`/messages/${chatId}/read`),
};

export const aiAPI = {
    generateDescription: (title, department) => api.post('/ai/generate-description', { title, department }),
    draftSupportReply: (d) => api.post('/ai/draft-support-reply', d),
    getWeeklyStudyPlan: (data) => api.post('/ai/weekly-study-plan', data),
    explainQuizQuestion: (data) => api.post('/ai/quiz-explain', data),
    generateCourseSyllabus: (data) => api.post('/ai/generate-syllabus', data),
    generateSubmissionFeedback: (data) => api.post('/ai/grading-feedback', data),
    generateStrategicReport: (data) => api.post('/ai/strategic-report', data),
    analyzeCode: (data) => api.post('/ai/analyze-code', data),
    evaluateMockInterview: (data) => api.post('/ai/mock-interview-evaluate', data),
};

export const applicationsAPI = {
    submit: (d) => api.post('/applications/submit', d),
    getMyStatus: () => api.get('/applications/my-status'),
    adminGetAll: () => api.get('/applications/admin/all'),
    adminReview: (id, d) => api.put(`/applications/admin/${id}/review`, d),
};

export const recycleBinAPI = {
    getDeletedItems: () => api.get('/recycle-bin'),
    getDeletedCounts: () => api.get('/recycle-bin/counts'),
    restoreItem: (type, id) => api.put('/recycle-bin/restore', { type, id }),
    permanentlyDelete: (type, id) => api.delete(`/recycle-bin/${type}/${id}`),
};

export const webAuthnAPI = {
    getRegistrationOptions: () => api.get('/webauthn/registration-options'),
    verifyRegistration: (data) => api.post('/webauthn/verify-registration', data),
    getLoginOptions: (email) => api.post('/webauthn/login-options', { email }),
    verifyLogin: (data) => api.post('/webauthn/verify-login', data),
};

export const notesAPI = {
    getAll: () => api.get('/notes'),
    create: (d) => api.post('/notes', d),
    update: (id, d) => api.put(`/notes/${id}`, d),
    delete: (id) => api.delete(`/notes/${id}`),
};

export const flashcardsAPI = {
    getAll: () => api.get('/flashcards'),
    create: (d) => api.post('/flashcards', d),
    toggleMastered: (id) => api.put(`/flashcards/${id}/master`),
    delete: (id) => api.delete(`/flashcards/${id}`),
};

export const projectsAPI = {
    getAll: () => api.get('/projects'),
    create: (d) => api.post('/projects', d),
    delete: (id) => api.delete(`/projects/${id}`),
};

export const studyRoomsAPI = {
    getAll: () => api.get('/study-rooms'),
    create: (d) => api.post('/study-rooms', d),
    join: (id) => api.post(`/study-rooms/${id}/join`),
};

export const mockInterviewsAPI = {
    getAll: () => api.get('/ai/mock-interviews'),
    save: (d) => api.post('/ai/mock-interviews', d),
};

export const calendarAPI = {
    getEvents: () => api.get('/calendar/events'),
    createEvent: (d) => api.post('/calendar/events', d),
    deleteEvent: (id) => api.delete(`/calendar/events/${id}`),
};

export const courseAPI = {
    getInstructorCourses: () => api.get('/courses/my-courses'),
};

export const categoriesAPI = {
    getAll: () => api.get('/categories'),
    create: (data) => api.post('/categories', data),
    update: (id, data) => api.put(`/categories/${id}`, data),
    delete: (id) => api.delete(`/categories/${id}`),
};

export const sectionsAPI = {
    getByCourse: (courseId) => api.get(`/courses/${courseId}/sections`),
    create: (courseId, data) => api.post(`/courses/${courseId}/sections`, data),
    delete: (courseId, sectionId) => api.delete(`/courses/${courseId}/sections/${sectionId}`),
};

export default api;

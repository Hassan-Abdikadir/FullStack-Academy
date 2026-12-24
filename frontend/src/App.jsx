import React, { useState } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import { useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import PageTransition from './components/common/PageTransition';
import { Toaster } from 'react-hot-toast';
import { ChatBotWidget } from './components/ChatBot/ChatBotWidget';
import PWAInstallPrompt from './components/common/PWAInstallPrompt';
import OfflineBanner from './components/common/OfflineBanner';

import LoginForm from './components/auth/LoginForm';
import SignupForm from './components/auth/SignupForm';
import ForgotPassword from './components/auth/ForgotPassword';
import ResetPassword from './components/auth/ResetPassword';
import LinkExpired from './components/auth/LinkExpired';
import VerifyEmail from './components/auth/VerifyEmail';
import VerifyCode from './components/auth/VerifyCode';
import GithubCallback from './components/auth/GithubCallback';
import MagicCallback from './components/auth/MagicCallback';

// Pages
import Home from './pages/Home/Home';
import Courses from './pages/Courses/Courses';
import CourseDetails from './pages/Courses/CourseDetails';
import LearningPaths from './pages/LearningPaths/LearningPaths';
import Instructors from './pages/Instructors/Instructors';
import Pricing from './pages/Pricing/Pricing';
import Blog from './pages/Blog/Blog';
import BlogPost from './pages/Blog/BlogPost';
import Contact from './pages/Contact/Contact';
import NotFound from './pages/NotFound/NotFound';
import VerifyCertificate from './pages/Public/VerifyCertificate';
import LexiAIPage from './pages/Public/LexiAIPage';

// Student Account Pages
import Profile from './pages/Dashboard/StudentDashboard/Account/Profile';
import EditProfile from './pages/Dashboard/StudentDashboard/Account/EditProfile';
import AccountSettings from './pages/Dashboard/StudentDashboard/Account/AccountSettings';
import SecuritySettings from './pages/Dashboard/StudentDashboard/Account/SecuritySettings';
import ChangePassword from './pages/Dashboard/StudentDashboard/Account/ChangePassword';

// Student Support & System Pages
import StudentNotifications from './pages/Dashboard/StudentDashboard/Support/Notifications';
import Messages from './pages/Dashboard/StudentDashboard/Support/Messages';
import HelpCenter from './pages/Dashboard/StudentDashboard/Support/HelpCenter';
import ContactSupport from './pages/Dashboard/StudentDashboard/Support/ContactSupport';
import LanguageSettings from './pages/Dashboard/StudentDashboard/Support/LanguageSettings';
import MyCourses from './pages/Dashboard/StudentDashboard/Learning/MyCourses';
import CoursePlayer from './pages/Dashboard/StudentDashboard/Learning/CoursePlayer';
import MyCertificates from './pages/Dashboard/StudentDashboard/Learning/MyCertificates';
import MyScores from './pages/Dashboard/StudentDashboard/Learning/MyScores';
import StudentRecycleBin from './pages/Dashboard/Common/RecycleBin';
import MyAnalytics from './pages/Dashboard/StudentDashboard/Analytics/MyAnalytics';
import MyGoals from './pages/Dashboard/StudentDashboard/Analytics/MyGoals';
import MyAchievements from './pages/Dashboard/StudentDashboard/Analytics/MyAchievements';
import MyProgress from './pages/Dashboard/StudentDashboard/Analytics/MyProgress';
import GlobalLeaderboard from './pages/Dashboard/StudentDashboard/Analytics/Leaderboard';
import Billing from './pages/Dashboard/StudentDashboard/Support/Billing';

// Newly Added Student & Enterprise Pages
import Wishlist from './pages/Dashboard/StudentDashboard/Learning/Wishlist';
import StudentNotes from './pages/Dashboard/StudentDashboard/Learning/StudentNotes';
import StudyCalendar from './pages/Dashboard/StudentDashboard/Learning/StudyCalendar';
import StudentCommunity from './pages/Dashboard/StudentDashboard/Support/StudentCommunity';
import StudentInvoices from './pages/Dashboard/StudentDashboard/Support/StudentInvoices';
import AITutorWorkspace from './pages/Dashboard/StudentDashboard/Learning/AITutorWorkspace';
import StudentFlashcards from './pages/Dashboard/StudentDashboard/Learning/StudentFlashcards';
import AIMockInterview from './pages/Dashboard/StudentDashboard/Learning/AIMockInterview';
import Leaderboard from './pages/Dashboard/StudentDashboard/Learning/Leaderboard';
import StudentCareers from './pages/Dashboard/StudentDashboard/Support/StudentCareers';
import LiveClassroomHub from './pages/Dashboard/InstructorDashboard/Teaching/LiveClassroomHub';
import OfficeHoursBooking from './pages/Dashboard/InstructorDashboard/Teaching/OfficeHoursBooking';
import ServerHealth from './pages/Dashboard/AdminDashboard/Support/ServerHealth';
import SystemMaintenance from './pages/Dashboard/AdminDashboard/Support/SystemMaintenance';
import ParentDashboard from './pages/Dashboard/ParentDashboard/ParentDashboard';

// Dashboards
import StudentDashboard from './pages/Dashboard/StudentDashboard/StudentDashboard';

// Instructor Components
import InstructorDashboard from './pages/Dashboard/InstructorDashboard/InstructorDashboard';
import InstructorPlaceholder from './pages/Dashboard/InstructorDashboard/Teaching/InstructorPlaceholder';
import InstructorCourses from './pages/Dashboard/InstructorDashboard/Teaching/InstructorCourses';
import LiveSessions from './pages/Dashboard/InstructorDashboard/Teaching/LiveSessions';
import CreateCourse from './pages/Dashboard/InstructorDashboard/Teaching/CreateCourse';
import CourseContent from './pages/Dashboard/InstructorDashboard/Teaching/CourseContent';
import ResourceLibrary from './pages/Dashboard/InstructorDashboard/Teaching/ResourceLibrary';

import Assignments from './pages/Dashboard/InstructorDashboard/Assessments/Assignments';
import Quizzes from './pages/Dashboard/InstructorDashboard/Assessments/Quizzes';
import QuestionBank from './pages/Dashboard/InstructorDashboard/Assessments/QuestionBank';
import Students from './pages/Dashboard/InstructorDashboard/Assessments/Students';

import InstructorAnalytics from './pages/Dashboard/InstructorDashboard/Finance/Analytics';
import Earnings from './pages/Dashboard/InstructorDashboard/Finance/Earnings';
import Payouts from './pages/Dashboard/InstructorDashboard/Finance/Payouts';
import Promotions from './pages/Dashboard/InstructorDashboard/Finance/Promotions';
import InstructorCoupons from './pages/Dashboard/InstructorDashboard/Finance/InstructorCoupons';

import InstructorReviews from './pages/Dashboard/InstructorDashboard/Community/Reviews';
import InstructorMessages from './pages/Dashboard/InstructorDashboard/Community/Messages';
import InstructorNotifications from './pages/Dashboard/InstructorDashboard/Community/Notifications';
import InstructorSettings from './pages/Dashboard/InstructorDashboard/Account/InstructorSettings';

// Admin Components
import AdminDashboard from './pages/Dashboard/AdminDashboard/AdminDashboard';
import UsersManagement from './pages/Dashboard/AdminDashboard/Management/UsersManagement';
import CoursesManagement from './pages/Dashboard/AdminDashboard/Management/CoursesManagement';
import Categories from './pages/Dashboard/AdminDashboard/Management/Categories';
import InstructorApplications from './pages/Dashboard/AdminDashboard/Management/InstructorApplications';
import RolePermissions from './pages/Dashboard/AdminDashboard/Management/RolePermissions';

import AdminAnalytics from './pages/Dashboard/AdminDashboard/Business/Analytics';
import Payments from './pages/Dashboard/AdminDashboard/Business/Payments';
import AdminPayouts from './pages/Dashboard/AdminDashboard/Business/AdminPayouts';
import AdminCoupons from './pages/Dashboard/AdminDashboard/Business/AdminCoupons';
import Reports from './pages/Dashboard/AdminDashboard/Business/Reports';
import AdminReviews from './pages/Dashboard/AdminDashboard/Business/Reviews';
import Certificates from './pages/Dashboard/AdminDashboard/Business/Certificates';

import BroadcastSystem from './pages/Dashboard/AdminDashboard/Support/BroadcastSystem';
import AdminNotifications from './pages/Dashboard/AdminDashboard/Support/Notifications';
import SystemSettings from './pages/Dashboard/AdminDashboard/Support/SystemSettings';
import LogsActivity from './pages/Dashboard/AdminDashboard/Support/LogsActivity';
import SupportTickets from './pages/Dashboard/AdminDashboard/Support/SupportTickets';
import SystemBackup from './pages/Dashboard/AdminDashboard/Support/SystemBackup';

// Support & Legal Pages
import FAQPage from './pages/Support/FAQPage';
import { TermsPage, PrivacyPage } from './pages/Support/TermsPrivacyPages';



function App() {
    const { user, login, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLoginSuccess = (userData) => {
        login(userData);
        // Redirect users to dashboard based on role
        if(userData.role === 'admin') navigate('/dashboard/admin');
        else if (userData.role === 'instructor') navigate('/dashboard/instructor');
        else navigate('/dashboard/student');
    };

    const DashboardRedirect = () => {
        if (!user) return <Navigate to="/login" />;
        if (user.role === 'admin') return <Navigate to="/dashboard/admin" />;
        if (user.role === 'instructor') return <Navigate to="/dashboard/instructor" />;
        return <Navigate to="/dashboard/student" />;
    };

    const AuthRedirect = ({ children }) => {
        if (user) {
            if (user.role === 'admin') return <Navigate to="/dashboard/admin" />;
            if (user.role === 'instructor') return <Navigate to="/dashboard/instructor" />;
            return <Navigate to="/dashboard/student" />;
        }
        return children;
    };

    // Show chatbot ONLY on public pages — hide on auth, /ai, and all dashboards
    const isAuthPage = ['/login', '/signup', '/forgot-password', '/reset-password', '/verify-email', '/verify-code', '/link-expired'].some(p => location.pathname.startsWith(p));
    const isAIPage = location.pathname === '/ai';
    const isDashboard = location.pathname.startsWith('/dashboard');
    const showChatBot = !isAuthPage && !isAIPage && !isDashboard;

    return (
        <div className="main-wrapper">
            {/* 🌐 Offline Status Indicator Banner */}
            <OfflineBanner />

            {/* 📲 PWA Mobile Installation Prompt Banner */}
            <PWAInstallPrompt />

            <Toaster position="top-right" reverseOrder={false} />

            <main className="main-content">
                <AnimatePresence mode="wait">
                    <Routes location={location} key={location.pathname}>
                        <Route path="/" element={<PageTransition><Home user={user} onLogout={logout} /></PageTransition>} />
                        <Route path="/verify-certificate/:id" element={<PageTransition><VerifyCertificate user={user} onLogout={logout} /></PageTransition>} />
                        <Route path="/ai" element={<PageTransition><LexiAIPage user={user} onLogout={logout} /></PageTransition>} />

                        <Route path="/login" element={
                            <PageTransition>
                                <div className="auth-page-container">
                                    <LoginForm onLoginSuccess={handleLoginSuccess} />
                                </div>
                            </PageTransition>
                        } />
                        <Route path="/signup" element={
                            <PageTransition>
                                <div className="auth-page-container">
                                    <SignupForm onLoginSuccess={handleLoginSuccess} />
                                </div>
                            </PageTransition>
                        } />
                        <Route path="/auth/github/callback" element={
                            <PageTransition>
                                <div className="auth-page-container">
                                    <GithubCallback onLoginSuccess={handleLoginSuccess} />
                                </div>
                            </PageTransition>
                        } />
                        <Route path="/auth/magic-callback" element={
                            <PageTransition>
                                <div className="auth-page-container">
                                    <MagicCallback onLoginSuccess={handleLoginSuccess} />
                                </div>
                            </PageTransition>
                        } />
                    <Route path="/forgot-password" element={
                        <PageTransition>
                            <div className="auth-page-container">
                                <ForgotPassword />
                            </div>
                        </PageTransition>
                    } />
                    <Route path="/verify-email/:token" element={
                        <PageTransition>
                            <div className="auth-page-container">
                                <VerifyEmail />
                            </div>
                        </PageTransition>
                    } />
                    <Route path="/verify-code" element={
                        <PageTransition>
                            <div className="auth-page-container">
                                <VerifyCode />
                            </div>
                        </PageTransition>
                    } />
                    <Route path="/link-expired" element={
                        <AuthRedirect>
                            <PageTransition>
                                <div className="auth-page-container">
                                    <LinkExpired />
                                </div>
                            </PageTransition>
                        </AuthRedirect>
                    } />
                    <Route path="/reset-password" element={
                        <AuthRedirect>
                            <PageTransition>
                                <div className="auth-page-container">
                                    <ResetPassword />
                                </div>
                            </PageTransition>
                        </AuthRedirect>
                    } />

                    {/* Unified Dashboard Entry Point */}
                    <Route path="/dashboard" element={
                        <ProtectedRoute>
                            <PageTransition>
                                <DashboardRedirect />
                            </PageTransition>
                        </ProtectedRoute>
                    } />

                    {/* Role-Based Dashboard Routes */}
                    <Route path="/dashboard/student" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <StudentDashboard />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/profile" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <Profile />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/profile/edit" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <EditProfile />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/settings" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <AccountSettings />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/security" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <SecuritySettings />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/password" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <ChangePassword />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/notifications" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <StudentNotifications />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/messages" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <Messages />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/help" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <HelpCenter />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/contact" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <ContactSupport />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/careers" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <StudentCareers />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/mock-interview" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <AIMockInterview />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/language" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <LanguageSettings />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/ai-tutor" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <AITutorWorkspace />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/flashcards" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <StudentFlashcards />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/wishlist" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <Wishlist />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/notes" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <StudentNotes />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/calendar" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <StudyCalendar />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/community" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <StudentCommunity />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/invoices" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <StudentInvoices />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/my-courses" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <MyCourses />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/play/:courseId" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <CoursePlayer />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/certificates" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <MyCertificates />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/scores" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <MyScores />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/analytics" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <MyAnalytics />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/goals" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <MyGoals />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/achievements" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <MyAchievements />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/leaderboard" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <Leaderboard />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/global-leaderboard" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <GlobalLeaderboard />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/my-progress" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <MyProgress />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/billing" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <Billing />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/student/recycle-bin" element={
                        <ProtectedRoute role="student">
                            <PageTransition>
                                <StudentRecycleBin />
                            </PageTransition>
                        </ProtectedRoute>
                    } />

                    {/* Instructor Dashboard Routes */}
                    <Route path="/dashboard/instructor/classroom" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <LiveClassroomHub />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/office-hours" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <OfficeHoursBooking />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/resources" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <ResourceLibrary />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <InstructorDashboard />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/courses" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <InstructorCourses />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/live" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <LiveSessions />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/create" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <CreateCourse />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/content" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <CourseContent />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/content/:courseId" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <CourseContent />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/assignments" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <Assignments />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/quizzes" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <Quizzes />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/question-bank" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <QuestionBank />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/students" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <Students />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/analytics" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <InstructorAnalytics />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/earnings" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <Earnings />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/payouts" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <Payouts />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/promotions" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <Promotions />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/coupons" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <InstructorCoupons />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/reviews" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <InstructorReviews />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/messages" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <InstructorMessages />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/notifications" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <InstructorNotifications />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/settings" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <InstructorSettings />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/instructor/recycle-bin" element={
                        <ProtectedRoute role="instructor">
                            <PageTransition>
                                <StudentRecycleBin />
                            </PageTransition>
                        </ProtectedRoute>
                    } />

                    <Route path="/dashboard/admin" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <AdminDashboard />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/users" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <UsersManagement title="Users Management" />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/instructors" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <UsersManagement title="Instructors" roleFilter="instructor" />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/students" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <UsersManagement title="Students" roleFilter="student" />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/instructor-applications" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <InstructorApplications />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/roles" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <RolePermissions />
                            </PageTransition>
                        </ProtectedRoute>
                    } />

                    <Route path="/dashboard/admin/courses" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <CoursesManagement />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/categories" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <Categories />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/analytics" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <AdminAnalytics />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/payments" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <Payments />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/payouts" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <AdminPayouts />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/coupons" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <AdminCoupons />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/reports" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <Reports />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/reviews" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <AdminReviews />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/certificates" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <Certificates />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/notifications" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <AdminNotifications />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/broadcasts" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <BroadcastSystem />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/server-health" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <ServerHealth />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/maintenance" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <SystemMaintenance />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/settings" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <SystemSettings />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/logs" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <LogsActivity />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/tickets" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <SupportTickets />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/backup" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <SystemBackup />
                            </PageTransition>
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin/recycle-bin" element={
                        <ProtectedRoute role="admin">
                            <PageTransition>
                                <StudentRecycleBin />
                            </PageTransition>
                        </ProtectedRoute>
                    } />

                    {/* Parent / Sponsor Dashboard */}
                    <Route path="/dashboard/parent" element={
                        <ProtectedRoute role="parent">
                            <PageTransition>
                                <ParentDashboard />
                            </PageTransition>
                        </ProtectedRoute>
                    } />

                    {/* Other Routes */}
                    <Route path="/courses" element={<PageTransition><Courses user={user} onLogout={logout} /></PageTransition>} />
                    <Route path="/courses/:id" element={<CourseDetails />} />
                    <Route path="/learning-paths" element={<PageTransition><LearningPaths user={user} onLogout={logout} /></PageTransition>} />
                    <Route path="/instructors" element={<PageTransition><Instructors user={user} onLogout={logout} /></PageTransition>} />
                    <Route path="/pricing" element={<PageTransition><Pricing user={user} onLogout={logout} /></PageTransition>} />
                    <Route path="/blog" element={<PageTransition><Blog user={user} onLogout={logout} /></PageTransition>} />
                    <Route path="/blog/:slug" element={<PageTransition><BlogPost user={user} onLogout={logout} /></PageTransition>} />
                    <Route path="/contact" element={<PageTransition><Contact user={user} onLogout={logout} /></PageTransition>} />
                    <Route path="/faq" element={<PageTransition><FAQPage /></PageTransition>} />
                    <Route path="/terms" element={<PageTransition><TermsPage /></PageTransition>} />
                    <Route path="/privacy" element={<PageTransition><PrivacyPage /></PageTransition>} />
                    <Route path="*" element={<PageTransition><NotFound user={user} onLogout={logout} /></PageTransition>} />
                    </Routes>
                </AnimatePresence>
            </main>

            {/* ── Lexi AI Chatbot — shown on all public pages ── */}
            {showChatBot && <ChatBotWidget />}
        </div>
    );
}

export default App;

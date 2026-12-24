import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard, BookOpen, Bot, Bell, User,
    GraduationCap, Users, BarChart3, Settings, ShieldCheck
} from 'lucide-react';
import './MobileBottomNav.css';

const MobileBottomNav = ({ onOpenMobileSidebar }) => {
    const { user } = useAuth();
    const location = useLocation();
    const role = user?.role || 'student';

    const getNavItems = () => {
        if (role === 'admin') {
            return [
                { to: '/dashboard/admin', icon: <LayoutDashboard size={18} />, label: 'Dashboard', exact: true },
                { to: '/dashboard/admin/users', icon: <Users size={18} />, label: 'Users' },
                { to: '/dashboard/admin/courses', icon: <BookOpen size={18} />, label: 'Courses' },
                { to: '/dashboard/admin/notifications', icon: <Bell size={18} />, label: 'Notifs' },
                { to: '/dashboard/admin/settings', icon: <Settings size={18} />, label: 'Settings' },
            ];
        }
        if (role === 'instructor') {
            return [
                { to: '/dashboard/instructor', icon: <LayoutDashboard size={18} />, label: 'Overview', exact: true },
                { to: '/dashboard/instructor/courses', icon: <BookOpen size={18} />, label: 'Courses' },
                { to: '/dashboard/instructor/students', icon: <Users size={18} />, label: 'Students' },
                { to: '/dashboard/instructor/analytics', icon: <BarChart3 size={18} />, label: 'Analytics' },
                { to: '/dashboard/instructor/settings', icon: <Settings size={18} />, label: 'Settings' },
            ];
        }
        // Student default
        return [
            { to: '/dashboard/student', icon: <LayoutDashboard size={18} />, label: 'Home', exact: true },
            { to: '/dashboard/student/my-courses', icon: <BookOpen size={18} />, label: 'Courses' },
            { to: '/dashboard/student/ai-tutor', icon: <Bot size={18} />, label: 'AI Tutor' },
            { to: '/dashboard/student/notifications', icon: <Bell size={18} />, label: 'Alerts' },
            { to: '/dashboard/student/profile', icon: <User size={18} />, label: 'Profile' },
        ];
    };

    const navItems = getNavItems();

    return (
        <div className="mobile-bottom-nav">
            {navItems.map((item) => {
                const isActive = item.exact
                    ? location.pathname === item.to
                    : location.pathname.startsWith(item.to);

                return (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={`mb-nav-item ${isActive ? 'mb-nav-item--active' : ''}`}
                    >
                        {isActive && <div className="mb-nav-indicator" />}
                        <div className="mb-nav-icon-wrapper">
                            {item.icon}
                        </div>
                        <span>{item.label}</span>
                    </NavLink>
                );
            })}
        </div>
    );
};

export default MobileBottomNav;

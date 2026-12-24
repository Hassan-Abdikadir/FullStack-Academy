import { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import LexiAIWidget from './LexiAIWidget';
import MobileBottomNav from './MobileBottomNav';
import AutoLock from '../auth/AutoLock';
import { useAuth } from '../../context/AuthContext';
import { ThemeProvider } from '../../context/ThemeContext';
import DashboardFooter from './DashboardFooter';
import './DashboardLayout.css';

const COLLAPSE_KEY = 'sb_collapsed';

const DashboardLayout = ({ children, title }) => {
    const { user } = useAuth();
    const location = useLocation();
    const role = user?.role || 'student';

    const roleClass =
        role === 'instructor' ? 'layout-instructor' :
        role === 'admin'      ? 'layout-admin'      :
                                'layout-student';

    /* ── Sidebar collapse state (persisted) ── */
    const [collapsed, setCollapsed] = useState(() => {
        try { return localStorage.getItem(COLLAPSE_KEY) === 'true'; } catch { return false; }
    });

    const handleToggleCollapse = useCallback(() => {
        setCollapsed(prev => {
            const next = !prev;
            try { localStorage.setItem(COLLAPSE_KEY, String(next)); } catch {}
            return next;
        });
    }, []);

    /* ── Mobile drawer state ── */
    const [mobileOpen, setMobileOpen] = useState(false);

    const openMobile  = useCallback(() => setMobileOpen(true),  []);
    const closeMobile = useCallback(() => setMobileOpen(false), []);

    /* Close mobile drawer on route change */
    useEffect(() => { setMobileOpen(false); }, [location.pathname]);

    /* Close mobile drawer on Escape key */
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') setMobileOpen(false); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, []);

    return (
        <ThemeProvider role={role}>
            <div className={`dashboard-container ${roleClass}`}>

                {/* ── Mobile Overlay Backdrop ── */}
                {mobileOpen && (
                    <div
                        className="sb-mobile-overlay"
                        onClick={closeMobile}
                        aria-label="Close sidebar"
                    />
                )}

                {/* ── Sidebar ── */}
                <Sidebar
                    collapsed={collapsed}
                    onToggleCollapse={handleToggleCollapse}
                    mobileOpen={mobileOpen}
                />

                {/* ── Main Content ── */}
                <div className={`dashboard-main ${collapsed ? 'sb-main-collapsed' : ''}`}>
                    <Topbar
                        title={title}
                        onMenuToggle={openMobile}
                    />
                    <div className="dashboard-content">
                        {children}
                        <DashboardFooter />
                    </div>
                </div>

                {/* 📱 Mobile Bottom Navigation Dock */}
                <MobileBottomNav onOpenMobileSidebar={openMobile} />

                {/* Lexi AI — context-aware for all roles */}
                <LexiAIWidget />

                {/* 🔒 Auto-Lock Inactivity Monitor */}
                <AutoLock />

            </div>
        </ThemeProvider>
    );
};

export default DashboardLayout;

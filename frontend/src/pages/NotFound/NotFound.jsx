import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, Search } from 'lucide-react';
import Navbar from "../../layouts/Navbar";
import Footer from "../../layouts/Footer";
import './NotFound.css';

const NotFound = ({ user, onLogout }) => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="not-found-page">
            <Navbar user={user} onLogout={onLogout} />

            {/* Background */}
            <div className="nf-bg-container">
                <div className="nf-glow nf-glow-1" />
                <div className="nf-glow nf-glow-2" />
                <div className="nf-grid" />
                
                {/* Floating Particles */}
                <div className="nf-particles">
                    {[...Array(15)].map((_, i) => (
                        <div key={i} className="nf-particle" style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 10}s`,
                            animationDuration: `${10 + Math.random() * 10}s`
                        }} />
                    ))}
                </div>
            </div>

            <main className="nf-main">
                <motion.div 
                    className="nf-content"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                    <div className="nf-glitch-wrapper">
                        <h1 className="nf-404" data-text="404">404</h1>
                    </div>
                    
                    <motion.h2 
                        className="nf-title"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3, duration: 0.6 }}
                    >
                        Page Not Found
                    </motion.h2>
                    
                    <motion.p 
                        className="nf-desc"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4, duration: 0.6 }}
                    >
                        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable. Let's get you back on track.
                    </motion.p>
                    
                    <motion.div 
                        className="nf-actions"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5, duration: 0.5 }}
                    >
                        <Link to="/" className="nf-btn-primary">
                            <Home size={18} />
                            Back to Home
                        </Link>
                        <button onClick={() => window.history.back()} className="nf-btn-secondary">
                            <ArrowLeft size={18} />
                            Go Back
                        </button>
                    </motion.div>

                    <motion.div 
                        className="nf-quick-links"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7, duration: 0.6 }}
                    >
                        <span>Popular Pages:</span>
                        <Link to="/courses">Courses</Link>
                        <Link to="/learning-paths">Learning Paths</Link>
                        <Link to="/blog">Blog</Link>
                    </motion.div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
};

export default NotFound;

import React from 'react';
import { ShieldCheck, FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function TermsPage() {
    return (
        <div style={{ minHeight: '100vh', background: '#020617', color: '#fff', padding: '60px 20px', fontFamily: 'system-ui, sans-serif' }}>
            <div style={{ maxWidth: 800, margin: '0 auto' }}>
                <Link to="/" style={{ color: '#60a5fa', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 30, fontSize: '0.9rem', fontWeight: 700 }}>
                    <ArrowLeft size={16} /> Return to Home
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <FileText size={28} color="#0563f3" />
                    <h1 style={{ fontSize: '2.2rem', fontWeight: 900, margin: 0 }}>Terms of Service</h1>
                </div>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', marginBottom: 30 }}>Last updated: August 2026</p>

                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 24, padding: 32, lineHeight: 1.8, color: 'rgba(255,255,255,0.7)' }}>
                    <h3 style={{ color: '#fff', fontSize: '1.2rem', margin: '0 0 10px' }}>1. Acceptance of Terms</h3>
                    <p style={{ marginBottom: 24 }}>By accessing and using our Digital Education System, you agree to comply with all terms and conditions set forth herein.</p>

                    <h3 style={{ color: '#fff', fontSize: '1.2rem', margin: '0 0 10px' }}>2. Intellectual Property Rights</h3>
                    <p style={{ marginBottom: 24 }}>All course materials, video lectures, source codes, and documentation provided on this platform are owned by the system or respective instructors.</p>

                    <h3 style={{ color: '#fff', fontSize: '1.2rem', margin: '0 0 10px' }}>3. Account Security</h3>
                    <p style={{ margin: 0 }}>You are responsible for maintaining the confidentiality of your credentials and multi-factor authentication devices.</p>
                </div>
            </div>
        </div>
    );
}

export function PrivacyPage() {
    return (
        <div style={{ minHeight: '100vh', background: '#020617', color: '#fff', padding: '60px 20px', fontFamily: 'system-ui, sans-serif' }}>
            <div style={{ maxWidth: 800, margin: '0 auto' }}>
                <Link to="/" style={{ color: '#60a5fa', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 30, fontSize: '0.9rem', fontWeight: 700 }}>
                    <ArrowLeft size={16} /> Return to Home
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <ShieldCheck size={28} color="#10b981" />
                    <h1 style={{ fontSize: '2.2rem', fontWeight: 900, margin: 0 }}>Privacy Policy</h1>
                </div>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', marginBottom: 30 }}>Last updated: August 2026</p>

                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 24, padding: 32, lineHeight: 1.8, color: 'rgba(255,255,255,0.7)' }}>
                    <h3 style={{ color: '#fff', fontSize: '1.2rem', margin: '0 0 10px' }}>1. Data Encryption &amp; Protection</h3>
                    <p style={{ marginBottom: 24 }}>We utilize enterprise-grade AES-256 encryption and TLS 1.3 protocol to safeguard all personal and payment information.</p>

                    <h3 style={{ color: '#fff', fontSize: '1.2rem', margin: '0 0 10px' }}>2. Information Collection</h3>
                    <p style={{ margin: 0 }}>We collect registration data, learning analytics progress, and quiz responses solely to personalize your educational experience.</p>
                </div>
            </div>
        </div>
    );
}

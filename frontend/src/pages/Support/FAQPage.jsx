import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown, Search, BookOpen, ShieldCheck, CreditCard, Award, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FAQPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [openIndex, setOpenIndex] = useState(null);

    const faqs = [
        {
            category: 'Enrollment & Access',
            q: 'Sideen ugu qori karaa koorso (How do I enroll in a course)?',
            a: 'Waxaad ka dooran kartaa koorsada aad rabto catalog-ka koorsooyinka, ka dibna riix badhanka "Enroll Now". Waxaad ku bixin kartaa Visa, Mastercard, ama nidaamka lacag bixinta ee EVC Plus / Zaad.'
        },
        {
            category: 'Certificates & XP',
            q: 'Ma helayaa Shahaado rasmiga ah marka aan koorsada dhamaystiro?',
            a: 'Haa! Dhammaan koorsooyinka aad dhamaystirto oo aad ka keento 70%+ imtixaanka ugu dambeeya waxay leeyihiin Shahaado Verified ah oo leh QR Code gaar ah iyo LinkedIn Share button.'
        },
        {
            category: 'Instructors & Teaching',
            q: 'Sideen ku noqon karaa Macallin (Instructor) ku baahiya koorsooyinka?',
            a: 'Waxaad ka dalban kartaa Profile-kaaga ama bogga "Apply as Instructor". Maamulka platform-ka ayaa dib u eegi doona xogtaada iyo khibradaada ka hor inta aan la ansixin portal-kaaga.'
        },
        {
            category: 'Payments & Subscriptions',
            q: 'Ma jirtaa hab lacag-bixin oo dib loogu soo celin karo (Refund Policy)?',
            a: 'Haa, waxaan leenahay 30-Maalmood Refund Policy haddii aad ka hesho 20% ka yar koorsada oo aad rabto in lacagtaada dib laguugu soo celiyo.'
        }
    ];

    const filtered = faqs.filter(f => f.q.toLowerCase().includes(searchQuery.toLowerCase()) || f.a.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div style={{ minHeight: '100vh', background: '#020617', color: '#fff', padding: '60px 20px', fontFamily: 'system-ui, sans-serif' }}>
            <div style={{ maxWidth: 800, margin: '0 auto' }}>
                <Link to="/" style={{ color: '#60a5fa', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 30, fontSize: '0.9rem', fontWeight: 700 }}>
                    <ArrowLeft size={16} /> Return to Home
                </Link>

                <div style={{ textAlign: 'center', marginBottom: 40 }}>
                    <div style={{ width: 60, height: 60, borderRadius: 20, background: 'rgba(5,99,243,0.15)', border: '1px solid rgba(5,99,243,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0563f3', margin: '0 auto 16px' }}>
                        <HelpCircle size={30} />
                    </div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-1px', margin: '0 0 10px' }}>Frequently Asked Questions</h1>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1rem', maxWidth: 500, margin: '0 auto' }}>Everything you need to know about our digital education system platform.</p>
                </div>

                {/* Search */}
                <div style={{ position: 'relative', marginBottom: 36 }}>
                    <Search size={18} style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                    <input
                        type="text"
                        placeholder="Search questions or keywords..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        style={{ width: '100%', height: 50, paddingLeft: 50, paddingRight: 20, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.95rem' }}
                    />
                </div>

                {/* Accordion */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {filtered.map((item, idx) => {
                        const isOpen = openIndex === idx;
                        return (
                            <div key={idx} style={{ borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                                <button
                                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                                    style={{ width: '100%', padding: '20px 24px', background: 'none', border: 'none', color: '#fff', fontSize: '1.05rem', fontWeight: 800, textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                                >
                                    <span>{item.q}</span>
                                    <ChevronDown size={18} style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s', color: '#60a5fa' }} />
                                </button>
                                <AnimatePresence>
                                    {isOpen && (
                                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                                            <div style={{ padding: '0 24px 20px', fontSize: '0.92rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: 14 }}>
                                                {item.a}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

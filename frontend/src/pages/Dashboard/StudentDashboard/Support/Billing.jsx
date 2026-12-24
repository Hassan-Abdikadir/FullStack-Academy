import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { paymentsAPI } from '../../../../services/api';
import { 
    CreditCard, Download, Receipt, Calendar, 
    CheckCircle, Clock, AlertTriangle, ArrowUpRight, 
    Search, Zap, ShieldCheck, TrendingUp, History
} from 'lucide-react';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import { useAuth } from '../../../../context/AuthContext';

/* ─── Hook: CountUp ─────────────────────────────────────── */
function useCountUp(target, duration = 1500, isCurrency = true) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    
    useEffect(() => {
        const numTarget = typeof target === 'number' ? target : parseFloat(target) || 0;
        if (!inView || numTarget === 0) {
            setVal(isCurrency ? `$${numTarget.toFixed(2)}` : numTarget);
            return;
        }
        let start = 0;
        const step = numTarget / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= target) { 
                setVal(isCurrency ? `$${numTarget.toFixed(2)}` : Math.round(numTarget)); 
                clearInterval(timer); 
            }
            else setVal(isCurrency ? `$${start.toFixed(2)}` : Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [inView, target, duration, isCurrency]);
    
    return { val, ref };
}

/* ─── Premium Stat Card ─────────────────────────────────── */
const StatCard = ({ icon, label, sublabel, value, color, delay = 0, isCurrency = true }) => {
    const { val, ref } = useCountUp(value, 1500, isCurrency);
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay, type: 'spring', stiffness: 240, damping: 22 }}
            whileHover={{ y: -6, scale: 1.03 }}
            style={{
                padding: '24px 20px', borderRadius: 24, flex: 1, minWidth: 160,
                background: `linear-gradient(145deg, ${color}12 0%, rgba(2,6,23,0.55) 100%)`,
                border: `1px solid ${color}28`,
                boxShadow: `0 12px 40px ${color}12, inset 0 1px 0 rgba(255,255,255,0.07)`,
                backdropFilter: 'blur(14px)',
                position: 'relative', overflow: 'hidden',
                cursor: 'default', transition: 'all 0.25s ease'
            }}
        >
            <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.45, 0.2] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${color}35 0%, transparent 70%)`, pointerEvents: 'none' }}
            />
            <div style={{ color, marginBottom: 14, display: 'flex', opacity: 0.85 }}>
                {icon}
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: `0 0 24px ${color}70`, letterSpacing: '-1px', marginBottom: 6 }}>
                {val}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'rgba(255,255,255,0.7)', marginBottom: 3 }}>{label}</div>
            {sublabel && <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>{sublabel}</div>}
        </motion.div>
    );
};

const StatusBadge = ({ status }) => {
    const s = (status || '').toLowerCase();
    const config = {
        paid: { color: '#10b981', label: 'Secured', bg: 'rgba(16,185,129,0.1)' },
        pending: { color: '#f59e0b', label: 'Processing', bg: 'rgba(245,158,11,0.1)' },
        failed: { color: '#ef4444', label: 'Revoked', bg: 'rgba(239,68,68,0.1)' }
    };
    const c = config[s] || config.failed;
    
    return (
        <span style={{ 
            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, 
            background: c.bg, color: c.color, fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', 
            border: `1px solid ${c.color}20` 
        }}>
            <motion.span 
                animate={{ opacity: [1, 0.4, 1] }} 
                transition={{ duration: 2, repeat: Infinity }}
                style={{ width: 5, height: 5, borderRadius: '50%', background: c.color, boxShadow: `0 0 8px ${c.color}` }}
            />
            {c.label}
        </span>
    );
};

export default function Billing() {
    const { user } = useAuth();
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        paymentsAPI.getMy()
            .then(res => setPayments(res.data.data || res.data || []))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const totalSpent = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const lastPayment = payments.length > 0 ? (payments[0].amount || 0) : 0;
    
    // Sort and Filter
    const sorted = [...payments]
        .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt))
        .filter(p => {
            if (!search) return true;
            const q = search.toLowerCase();
            const idMatch = (p._id || '').toLowerCase().includes(q);
            const titleMatch = (p.courseId?.title || '').toLowerCase().includes(q);
            return idMatch || titleMatch;
        });

    const exportColumns = [
        { header: 'Transaction ID', key: p => p._id ? p._id.substring(p._id.length-8).toUpperCase() : '' },
        { header: 'Description', key: p => p.courseId?.title || 'System License / Course Access' },
        { header: 'Type', key: () => 'One-time Transaction' },
        { header: 'Amount ($)', key: 'amount' },
        { header: 'Date', key: p => new Date(p.createdAt).toLocaleDateString() },
        { header: 'Status', key: p => (p.status || 'paid').toUpperCase() }
    ];

    if (loading) return (
        <DashboardLayout title="Financial Hub">
            <div className="premium-spinner-container">
                <div className="premium-spinner" />
                <p className="premium-spinner-text">Syncing financial records...</p>
            </div>
        </DashboardLayout>
    );

    const animationVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: (i) => ({ 
            opacity: 1, 
            y: 0, 
            transition: { 
                delay: 0.1 * i,
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1]
            } 
        })
    };

    return (
        <DashboardLayout title="Billing & Subscriptions">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">
                
                {/* ══ ULTRA-PREMIUM HERO BANNER — BILLING ══ */}
                <motion.div
                    initial={{ opacity:0, y:-24 }}
                    animate={{ opacity:1, y:0 }}
                    transition={{ duration:0.6, ease:[0.22,1,0.36,1] }}
                    style={{
                        borderRadius:32, padding:'28px 32px', marginBottom:30,
                        background:'linear-gradient(135deg, rgba(139,92,246,0.14) 0%, rgba(5,99,243,0.10) 55%, rgba(16,185,129,0.07) 100%)',
                        border:'1px solid rgba(139,92,246,0.2)',
                        position:'relative', overflow:'hidden',
                        display:'flex', justifyContent:'space-between', alignItems:'center',
                        flexWrap:'nowrap', gap:32,
                        boxShadow:'0 32px 80px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.08)',
                    }}
                >
                    {/* depth orbs */}
                    <motion.div animate={{ scale:[1,1.3,1], opacity:[0.2,0.5,0.2] }} transition={{ duration:7, repeat:Infinity, ease:'easeInOut' }}
                        style={{ position:'absolute', top:-100, right:-100, width:440, height:440, background:'radial-gradient(circle, rgba(139,92,246,0.24) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div animate={{ scale:[1,1.18,1], x:[0,-20,0] }} transition={{ duration:11, repeat:Infinity, ease:'easeInOut', delay:3 }}
                        style={{ position:'absolute', bottom:-80, left:-80, width:360, height:360, background:'radial-gradient(circle, rgba(5,99,243,0.14) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div animate={{ y:[0,-25,0], opacity:[0.05,0.14,0.05] }} transition={{ duration:9, repeat:Infinity, ease:'easeInOut', delay:5 }}
                        style={{ position:'absolute', top:'25%', left:'40%', width:200, height:200, background:'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />

                    {/* grid */}
                    <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize:'52px 52px', pointerEvents:'none' }} />

                    {/* rotating rings */}
                    <motion.div animate={{ rotate:[0,360] }} transition={{ duration:26, repeat:Infinity, ease:'linear' }}
                        style={{ position:'absolute', top:-55, right:210, width:150, height:150, borderRadius:'50%', border:'1px dashed rgba(139,92,246,0.22)', pointerEvents:'none' }} />
                    <motion.div animate={{ rotate:[360,0] }} transition={{ duration:40, repeat:Infinity, ease:'linear' }}
                        style={{ position:'absolute', top:-85, right:165, width:225, height:225, borderRadius:'50%', border:'1px dashed rgba(5,99,243,0.12)', pointerEvents:'none' }} />

                    {/* particles */}
                    {[...Array(9)].map((_,i) => (
                        <motion.div key={i}
                            animate={{ y:[0,-20-(i*4),0], x:[0,(i%2===0?10:-10),0], opacity:[0.2,0.6,0.2] }}
                            transition={{ duration:4.5+i*0.8, repeat:Infinity, ease:'easeInOut', delay:i*0.5 }}
                            style={{
                                position:'absolute', pointerEvents:'none',
                                left:`${7+(i*10)}%`, top:`${14+(i%4)*20}%`,
                                width:3+(i%3)*2, height:3+(i%3)*2, borderRadius:'50%',
                                background:i%3===0?'rgba(139,92,246,0.7)':i%3===1?'rgba(5,99,243,0.6)':'rgba(16,185,129,0.6)',
                                boxShadow:i%3===0?'0 0 10px rgba(139,92,246,0.5)':i%3===1?'0 0 10px rgba(5,99,243,0.4)':'0 0 10px rgba(16,185,129,0.4)',
                            }} />
                    ))}

                    {/* LEFT */}
                    <div style={{ position:'relative', zIndex:2, flex:1, minWidth:260 }}>
                        <motion.div initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.15 }}
                            style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}
                        >
                            {/* Animated shield icon */}
                            <div style={{ position:'relative' }}>
                                <motion.div animate={{ rotate:[0,360] }} transition={{ duration:8, repeat:Infinity, ease:'linear' }}
                                    style={{ position:'absolute', inset:-3, borderRadius:20, background:'conic-gradient(from 0deg, #8b5cf6, #5b21b6, #8b5cf6)', opacity:0.5 }} />
                                <div style={{ width:50, height:50, borderRadius:16, position:'relative', zIndex:1, background:'#0a0f1d', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 24px rgba(139,92,246,0.35)' }}>
                                    <ShieldCheck size={24} color="#a78bfa" />
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize:'0.65rem', fontWeight:900, color:'#a78bfa', textTransform:'uppercase', letterSpacing:'2.5px' }}>Active Plan</div>
                                <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.3)', fontWeight:500 }}>Billing &amp; Transaction Center</div>
                            </div>
                        </motion.div>

                        <motion.h1 initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
                            style={{ fontSize:'1.9rem', fontWeight:900, color:'#fff', margin:'0 0 12px', letterSpacing:'-1.5px', lineHeight:1.1 }}
                        >
                            Standard
                            <span style={{ background:'linear-gradient(135deg, #a78bfa, #60a5fa, #34d399)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginLeft:12 }}>Enterprise</span>
                        </motion.h1>

                        <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}
                            style={{ color:'rgba(255,255,255,0.45)', margin:'0 0 22px', fontSize:'0.95rem', lineHeight:1.7, maxWidth:460 }}
                        >
                            Unlimited access to all courses, certifications, and exclusive mentorship — all secured.
                        </motion.p>

                        {/* Stat chips */}
                        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
                            style={{ display:'flex', gap:10, flexWrap:'wrap' }}
                        >
                            {[
                                { label:'Total Spent', value:`$${totalSpent.toFixed(2)}`, color:'#10b981' },
                                { label:'Transactions', value:payments.length, color:'#8b5cf6' },
                                { label:'Last Payment', value:`$${lastPayment.toFixed(2)}`, color:'#0563f3' },
                            ].map((s,i) => (
                                <motion.div key={i} whileHover={{ scale:1.05, y:-2 }}
                                    style={{ padding:'8px 16px', borderRadius:12, background:'rgba(0,0,0,0.28)', backdropFilter:'blur(12px)', border:`1px solid ${s.color}25`, textAlign:'center' }}
                                >
                                    <div style={{ fontSize:'1.05rem', fontWeight:900, color:s.color, lineHeight:1, textShadow:`0 0 16px ${s.color}50` }}>{s.value}</div>
                                    <div style={{ fontSize:'0.58rem', color:'rgba(255,255,255,0.4)', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.8px', marginTop:3 }}>{s.label}</div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>

                    {/* RIGHT */}
                    <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.25 }}
                        className="sd-hero-float sd-hero-glare sd-hero-pulse-orb"
                        style={{ display:'flex', flexDirection:'column', gap:14, position:'relative', zIndex:2, padding: '20px', background: 'rgba(2,6,23,0.4)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}
                    >
                        <motion.button whileHover={{ scale:1.05, y:-2, boxShadow:'0 20px 50px rgba(139,92,246,0.5)' }} whileTap={{ scale:0.95 }}
                            style={{ padding:'16px 32px', background:'linear-gradient(135deg, #8b5cf6, #5b21b6)', borderRadius:18, border:'none', color:'#fff', fontSize:'0.95rem', fontWeight:900, display:'flex', alignItems:'center', gap:10, cursor:'pointer', boxShadow:'0 12px 32px rgba(139,92,246,0.4)' }}
                        >
                            <ShieldCheck size={18}/> Manage Subscription
                        </motion.button>
                        <motion.button whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}
                            style={{ padding:'14px 32px', background:'rgba(255,255,255,0.04)', borderRadius:18, border:'1px solid rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.7)', fontSize:'0.9rem', fontWeight:800, cursor:'pointer', display:'flex', alignItems:'center', gap:8, backdropFilter:'blur(10px)' }}
                        >
                            <ArrowUpRight size={16}/> View Benefits
                        </motion.button>
                    </motion.div>
                </motion.div>

                {/* ── Financial Stats ── */}
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: 28 }}>
                    <StatCard icon={<TrendingUp size={24} />} label="Total Investment" sublabel="Lifetime contributions" value={totalSpent} color="#10b981" delay={0.1} />
                    <StatCard icon={<History size={24} />} label="Recent Transaction" sublabel="Latest order" value={lastPayment} color="#8b5cf6" delay={0.2} />
                    <StatCard icon={<CreditCard size={24} />} label="Stored Cards" sublabel="PCI Compliant" value={1} color="#3b82f6" delay={0.3} isCurrency={false} />
                </div>
                {/* ── Virtual Credit Card ── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 30, marginBottom: 40 }}>
                    <motion.div 
                        whileHover={{ rotateX: 5, rotateY: -10, scale: 1.02 }}
                        style={{ 
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.02))', 
                            backdropFilter: 'blur(20px)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.18)', 
                            padding: 30, position: 'relative', overflow: 'hidden', height: 220, 
                            boxShadow: '0 20px 50px rgba(0,0,0,0.5)', perspective: 1000
                        }}
                    >
                        <div style={{ position: 'absolute', top: -100, right: -50, width: 240, height: 240, background: 'radial-gradient(circle, rgba(5,99,243,0.4) 0%, transparent 70%)', filter: 'blur(30px)' }} />
                        <div style={{ position: 'absolute', bottom: -50, left: -50, width: 200, height: 200, background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)', filter: 'blur(30px)' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40, position: 'relative', zIndex: 1 }}>
                            <div style={{ color: '#fff', fontWeight: 900, fontSize: '1.2rem', letterSpacing: '2px', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>FullStack Card</div>
                            <div style={{ display: 'flex', gap: 6 }}>
                                <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(239,68,68,0.8)', boxShadow: '0 0 10px rgba(239,68,68,0.5)' }} />
                                <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(245,158,11,0.8)', marginLeft: -12, boxShadow: '0 0 10px rgba(245,158,11,0.5)' }} />
                            </div>
                        </div>
                        <div style={{ fontFamily: 'monospace', fontSize: '1.4rem', color: '#fff', letterSpacing: '4px', marginBottom: 20, textShadow: '0 2px 4px rgba(0,0,0,0.5)', position: 'relative', zIndex: 1 }}>
                            **** **** **** 4242
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', position: 'relative', zIndex: 1 }}>
                            <div>
                                <div style={{ marginBottom: 4 }}>Card Holder</div>
                                <div style={{ color: '#fff', fontWeight: 800 }}>{user?.fullName || 'John Doe'}</div>
                            </div>
                            <div>
                                <div style={{ marginBottom: 4 }}>Expires</div>
                                <div style={{ color: '#fff', fontWeight: 800 }}>12/28</div>
                            </div>
                        </div>
                    </motion.div>

                    <div className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', height: 220 }}>
                        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(5,99,243,0.1)', color: '#0563f3', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                            <CreditCard size={24} />
                        </div>
                        <h3 style={{ margin: '0 0 8px', color: '#fff', fontSize: '1.2rem', fontWeight: 800 }}>Manage Payment Methods</h3>
                        <p style={{ margin: '0 0 20px', color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', maxWidth: 280 }}>Add, update, or remove your credit cards securely.</p>
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                            style={{ padding: '12px 24px', background: 'rgba(5,99,243,0.1)', border: '1px solid rgba(5,99,243,0.3)', color: '#60a5fa', borderRadius: 12, fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <CreditCard size={16} /> Add New Card
                        </motion.button>
                    </div>
                </div>

                {/* ── Transaction Feed ── */}
                <div className="dashboard-card-premium" style={{ padding: '32px', background: 'rgba(2,6,23,0.3)', backdropFilter: 'blur(40px)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(139,92,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                                <Receipt size={20} />
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>Financial Ledger</h3>
                                <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>History of your enrollments and system contributions</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ position: 'relative' }}>
                                <Search size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                                <ValidatedInput 
                                    type="text" 
                                    placeholder="Trace transaction..." 
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    style={{ 
                                        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', 
                                        borderRadius: 12, padding: '10px 16px 10px 40px', color: '#fff', fontSize: '0.85rem', width: 240,
                                        outline: 'none', transition: 'all 0.3s'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = 'rgba(139,92,246,0.4)'}
                                    onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
                                    validationType="name"
                                />
                            </div>
                            <ExportMenu 
                                onExportCSV={() => exportToCSV(sorted, exportColumns, 'Billing_History')}
                                onExportPDF={() => exportToPDF(sorted, exportColumns, 'Billing_History', 'Student Billing & Purchase Ledger')}
                                onExportExcel={() => exportToExcel(sorted, exportColumns, 'Billing_History')}
                                onExportJSON={() => exportToJSON(sorted, exportColumns, 'Billing_History')}
                                onExportPrint={() => exportToPrint(sorted, exportColumns, 'Student Billing & Purchase Ledger')}
                                disabled={!sorted.length}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {sorted.length === 0 ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(255,255,255,0.01)', borderRadius: 20, border: '1px dashed rgba(255,255,255,0.1)' }}>
                                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.2)' }}>
                                    <Receipt size={32} />
                                </div>
                                <h4 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 800, margin: '0 0 8px' }}>Clean Ledger</h4>
                                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', maxWidth: 300, margin: '0 auto' }}>No financial activity detected. Explore our catalog to start your learning journey.</p>
                            </motion.div>
                        ) : (
                            <>
                                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 1fr) 2fr 1fr 1fr 1fr 60px', gap: 20, padding: '0 20px 15px', color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    <span>ID / Reference</span>
                                    <span>Description</span>
                                    <span>Amount</span>
                                    <span>Timestamp</span>
                                    <span>Security</span>
                                    <span style={{ textAlign: 'right' }}>Actions</span>
                                </div>
                                
                                <AnimatePresence initial={false}>
                                    {sorted.map((p, i) => (
                                        <motion.div
                                            key={p._id || i}
                                            custom={i}
                                            variants={animationVariants}
                                            initial="hidden"
                                            animate="visible"
                                            whileHover={{ scale: 1.005, background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.1)' }}
                                            style={{ 
                                                display: 'grid', gridTemplateColumns: 'minmax(120px, 1fr) 2fr 1fr 1fr 1fr 60px', gap: 20, 
                                                padding: '18px 20px', background: 'rgba(255,255,255,0.015)', borderRadius: 16, 
                                                border: '1px solid rgba(255,255,255,0.04)', alignItems: 'center', cursor: 'default',
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
                                                #{(p._id || '').slice(-8).toUpperCase()}
                                            </span>
                                            
                                            <div>
                                                <div style={{ color: '#fff', fontWeight: 800, fontSize: '0.95rem' }}>{p.courseId?.title || 'System License / Course Access'}</div>
                                                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <Zap size={10} style={{ color: '#8b5cf6' }} /> One-time Transaction
                                                </div>
                                            </div>

                                            <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff' }}>
                                                ${(p.amount || 0).toFixed(2)}
                                            </div>

                                            <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                                                <div style={{ color: '#fff' }}>{new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                                <div style={{ fontSize: '0.7rem', opacity: 0.5, marginTop: 2 }}>{new Date(p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                            </div>

                                            <div>
                                                <StatusBadge status={p.status || 'paid'} />
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                                <motion.button 
                                                    whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }} 
                                                    whileTap={{ scale: 0.9 }}
                                                    style={{ 
                                                        width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.05)', 
                                                        border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                                                        cursor: 'pointer', transition: 'all 0.2s' 
                                                    }}
                                                    title="Download Invoice"
                                                    onClick={() => exportToPDF([p], exportColumns, `Invoice_${p._id}`, `Payment Receipt # ${(p._id || '').slice(-8).toUpperCase()}`)}
                                                >
                                                    <Download size={16} />
                                                </motion.button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </>
                        )}
                    </div>
                </div>

                {/* ── Security / Help Tip ── */}
                <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
                    style={{ 
                        marginTop: 40, display: 'flex', alignItems: 'center', gap: 12, padding: '20px 24px', 
                        background: 'rgba(16,185,129,0.05)', borderRadius: 16, border: '1px solid rgba(16,185,129,0.1)', color: 'rgba(16,185,129,0.8)', fontSize: '0.85rem' 
                    }}
                >
                    <ShieldCheck size={18} />
                    <span>All transactions are encrypted and processed through our secure PCI-compliant servers. <strong>Need a refund or help with a payment?</strong> Reach out to our 24/7 dedicated support team.</span>
                </motion.div>

            </motion.div>
        </DashboardLayout>
    );
}

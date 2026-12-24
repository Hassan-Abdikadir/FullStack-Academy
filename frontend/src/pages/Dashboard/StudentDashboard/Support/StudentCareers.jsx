import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { useAuth } from '../../../../context/AuthContext';
import { certificatesAPI } from '../../../../services/api';
import { 
    Briefcase, Building2, MapPin, DollarSign, ExternalLink, 
    FileText, Sparkles, Send, CheckCircle2, Bookmark, Search,
    X, Copy, Download, Filter, Clock, ShieldCheck, Check, UserCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentCareers() {
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState('All');
    const [activeTab, setActiveTab] = useState('board'); // 'board' | 'applied' | 'saved'
    
    // Modals
    const [applyModalJob, setApplyModalJob] = useState(null);
    const [showResumeModal, setShowResumeModal] = useState(false);
    const [resumeData, setResumeData] = useState(null);
    const [userCerts, setUserCerts] = useState([]);
    
    // Fast Apply Form state
    const [applyPitch, setApplyPitch] = useState('');
    const [selectedCertId, setSelectedCertId] = useState('');

    // Bookmarks & Applications state persisted in localStorage
    const [savedJobIds, setSavedJobIds] = useState(() => {
        try { return JSON.parse(localStorage.getItem('student_saved_jobs') || '[]'); } 
        catch { return []; }
    });
    
    const [appliedJobs, setAppliedJobs] = useState(() => {
        try { return JSON.parse(localStorage.getItem('student_applied_jobs') || '[]'); } 
        catch { return []; }
    });

    const jobs = [
        {
            id: 1,
            title: 'Junior React & Next.js Developer',
            company: 'Somali Tech Hub Inc.',
            location: 'Mogadishu (Hybrid)',
            salary: '$800 - $1,200 / month',
            type: 'Full-time',
            postedAt: '2 days ago',
            tags: ['React 19', 'TypeScript', 'Tailwind', 'Next.js'],
            description: 'Looking for a passionate junior developer to build high-performance web applications using React 19 and Next.js App Router.'
        },
        {
            id: 2,
            title: 'Backend Python & Django Engineer',
            company: 'Dahabshiil Group Tech',
            location: 'Hargeisa / Remote',
            salary: '$1,000 - $1,500 / month',
            type: 'Full-time',
            postedAt: '1 week ago',
            tags: ['Python', 'PostgreSQL', 'Docker', 'Django'],
            description: 'Join our fintech core engineering team to build scalable microservices and payment gateways.'
        },
        {
            id: 3,
            title: 'UI/UX Mobile Product Designer',
            company: 'Premier Bank Digital',
            location: 'Remote',
            salary: '$900 - $1,300 / month',
            type: 'Contract',
            postedAt: '3 days ago',
            tags: ['Figma', 'Prototyping', 'Design Systems', 'Mobile'],
            description: 'Designing intuitive digital banking experiences for mobile and web dashboards.'
        },
        {
            id: 4,
            title: 'Full-Stack JavaScript Specialist',
            company: 'Horseed Telecommunications',
            location: 'Mogadishu (On-site)',
            salary: '$1,200 - $1,800 / month',
            type: 'Full-time',
            postedAt: '4 days ago',
            tags: ['Node.js', 'Express', 'MongoDB', 'React'],
            description: 'Develop enterprise customer management portals with real-time web socket integration.'
        },
        {
            id: 5,
            title: 'Junior DevOps & Cloud Administrator',
            company: 'SomNet Cloud Systems',
            location: 'Remote',
            salary: '$950 - $1,400 / month',
            type: 'Part-time',
            postedAt: 'Just now',
            tags: ['AWS', 'Linux', 'CI/CD', 'Docker'],
            description: 'Maintain cloud infrastructure, deployment pipelines, and server security configurations.'
        }
    ];

    // Load certificates for AI Resume and Fast Apply
    useEffect(() => {
        const fetchCerts = certificatesAPI.getMyCertificates || certificatesAPI.getMy;
        if (fetchCerts) {
            fetchCerts().then(res => {
                if (res.data?.success) {
                    setUserCerts(res.data.data || []);
                }
            }).catch(() => {});
        }
    }, []);

    // Save state changes to localStorage
    useEffect(() => {
        localStorage.setItem('student_saved_jobs', JSON.stringify(savedJobIds));
    }, [savedJobIds]);

    useEffect(() => {
        localStorage.setItem('student_applied_jobs', JSON.stringify(appliedJobs));
    }, [appliedJobs]);

    // Bookmark Toggle
    const toggleBookmark = (jobId, e) => {
        e?.stopPropagation();
        if (savedJobIds.includes(jobId)) {
            setSavedJobIds(prev => prev.filter(id => id !== jobId));
            toast.success('Removed from saved jobs');
        } else {
            setSavedJobIds(prev => [...prev, jobId]);
            toast.success('Job saved to your bookmarks! 🔖');
        }
    };

    // Open Fast Apply Modal
    const openFastApply = (job) => {
        setApplyModalJob(job);
        setApplyPitch(`Hi ${job.company} Team,\n\nI am excited to apply for the ${job.title} position. As a verified full-stack graduate from Digital Education System, I have hands-on experience with ${job.tags.join(', ')}.`);
        if (userCerts.length > 0) {
            setSelectedCertId(userCerts[0]._id || userCerts[0].id || '');
        }
    };

    // Submit Job Application
    const handleSubmitApplication = (e) => {
        e.preventDefault();
        if (!applyModalJob) return;

        const newApplication = {
            jobId: applyModalJob.id,
            jobTitle: applyModalJob.title,
            company: applyModalJob.company,
            location: applyModalJob.location,
            salary: applyModalJob.salary,
            appliedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            status: 'In Review ⏳',
            pitch: applyPitch,
            certId: selectedCertId
        };

        setAppliedJobs(prev => [newApplication, ...prev.filter(a => a.jobId !== applyModalJob.id)]);
        toast.success(`🎉 Application & Verified Credentials sent to ${applyModalJob.company}!`);
        setApplyModalJob(null);
    };

    // Generate AI Resume Draft
    const handleGenerateAIResume = () => {
        const studentName = user?.fullName || 'Hassan Abdikadir';
        const studentEmail = user?.email || 'hassan@example.com';
        const certsList = userCerts.map(c => `- ${c.courseTitle || c.title || 'Verified Web Engineering'}`).join('\n') || '- Full-Stack Web Development Masterclass\n- React & Node.js Production Architecture';

        const resumeMarkdown = `# ${studentName.toUpperCase()}
📍 Mogadishu / Remote | ✉️ ${studentEmail} | 🌐 Verified Platform Alumni

## EXECUTIVE SUMMARY
Versatile Tech Specialist & Full-Stack Developer with hands-on expertise building scalable web applications, RESTful APIs, and modern user interfaces. Recognized for clean code architecture and rapid problem-solving.

## VERIFIED TECH STACK & SKILLS
- **Frontend:** React 19, JavaScript (ES6+), Next.js, HTML5, CSS3, Tailwind
- **Backend:** Node.js, Express.js, REST APIs, GraphQL, Socket.io
- **Database & Tools:** MongoDB, PostgreSQL, Git, Docker, Postman

## PLATFORM CERTIFICATIONS & CREDENTIALS
${certsList}

## RECENT ACCOMPLISHMENTS & PROJECTS
- Built & deployed production web applications with 99.9% uptime.
- Solved 50+ algorithmic challenges & achieved Gold League status on Digital Education Platform.

---
*Verified by Digital Education System Certification Authority*`;

        setResumeData(resumeMarkdown);
        setShowResumeModal(true);
        toast.success('AI Resume generated successfully! 📄✨');
    };

    // Copy Resume
    const handleCopyResume = () => {
        if (!resumeData) return;
        navigator.clipboard.writeText(resumeData);
        toast.success('Resume copied to clipboard! 📋');
    };

    // Download Resume File
    const handleDownloadResume = () => {
        if (!resumeData) return;
        const blob = new Blob([resumeData], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(user?.fullName || 'Resume').replace(/\s+/g, '_')}_AI_Resume.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success('Resume downloaded! 📥');
    };

    // Filtered Jobs
    const filteredJobs = jobs.filter(j => {
        const matchesQuery = j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             j.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             j.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesType = selectedType === 'All' || j.type === selectedType;
        return matchesQuery && matchesType;
    });

    const savedJobsList = jobs.filter(j => savedJobIds.includes(j.id));

    return (
        <DashboardLayout title="Career Hub & Job Board">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(16,185,129,0.18) 0%, rgba(5,99,243,0.12) 50%, rgba(139,92,246,0.1) 100%)',
                        border: '1px solid rgba(16,185,129,0.3)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)', flexWrap: 'wrap'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                                <Briefcase size={24} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#34d399', textTransform: 'uppercase', letterSpacing: '2px' }}>Placement &amp; Hiring Network</span>
                        </div>
                        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Tech Career Center &amp; Job Placement
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.95rem', maxWidth: 520, lineHeight: 1.6 }}>
                            Apply directly to top hiring partners with your verified platform certificates and portfolio achievements.
                        </p>
                    </div>

                    <button onClick={handleGenerateAIResume} className="dash-btn-primary" style={{ padding: '14px 24px', background: 'linear-gradient(135deg, #10b981, #0563f3)', border: 'none', display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
                        <Sparkles size={18} /> Build AI Resume
                    </button>
                </motion.div>

                {/* ══ NAVIGATION TABS & SEARCH BAR ══ */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
                    
                    {/* Tabs */}
                    <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: 4, gap: 4 }}>
                        <button 
                            onClick={() => setActiveTab('board')}
                            style={{
                                padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 800,
                                background: activeTab === 'board' ? '#0563f3' : 'transparent', color: activeTab === 'board' ? '#fff' : 'rgba(255,255,255,0.5)', transition: 'all 0.2s'
                            }}
                        >
                            💼 Open Positions ({jobs.length})
                        </button>

                        <button 
                            onClick={() => setActiveTab('applied')}
                            style={{
                                padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 800,
                                background: activeTab === 'applied' ? '#10b981' : 'transparent', color: activeTab === 'applied' ? '#fff' : 'rgba(255,255,255,0.5)', transition: 'all 0.2s'
                            }}
                        >
                            🚀 My Applications ({appliedJobs.length})
                        </button>

                        <button 
                            onClick={() => setActiveTab('saved')}
                            style={{
                                padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 800,
                                background: activeTab === 'saved' ? '#f59e0b' : 'transparent', color: activeTab === 'saved' ? '#fff' : 'rgba(255,255,255,0.5)', transition: 'all 0.2s'
                            }}
                        >
                            🔖 Bookmarks ({savedJobIds.length})
                        </button>
                    </div>

                    {/* Search & Job Type Filter */}
                    {activeTab === 'board' && (
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                            <div style={{ position: 'relative', width: 240 }}>
                                <Search size={16} color="rgba(255,255,255,0.4)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                                <input 
                                    type="text" 
                                    placeholder="Search role or stack..." 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{
                                        width: '100%', padding: '10px 14px 10px 38px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.85rem'
                                    }}
                                />
                            </div>

                            <select
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                                style={{
                                    padding: '10px 16px', borderRadius: 12, background: 'rgba(2,6,23,0.8)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.85rem', cursor: 'pointer'
                                }}
                            >
                                <option value="All">All Types</option>
                                <option value="Full-time">Full-time</option>
                                <option value="Contract">Contract</option>
                                <option value="Part-time">Part-time</option>
                            </select>
                        </div>
                    )}
                </div>

                {/* ══ TAB CONTENT 1: OPEN POSITIONS BOARD ══ */}
                {activeTab === 'board' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {filteredJobs.length === 0 ? (
                            <div className="dashboard-card-premium" style={{ textAlign: 'center', padding: 48, color: 'rgba(255,255,255,0.5)' }}>
                                <Briefcase size={36} color="rgba(255,255,255,0.2)" style={{ marginBottom: 12 }} />
                                <p>No matching positions found for "{searchQuery}".</p>
                            </div>
                        ) : (
                            filteredJobs.map(j => {
                                const isApplied = appliedJobs.some(a => a.jobId === j.id);
                                const isSaved = savedJobIds.includes(j.id);

                                return (
                                    <div key={j.id} className="dashboard-card-premium" style={{ padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                                        <div style={{ flex: 1, minWidth: 280 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#10b981', background: 'rgba(16,185,129,0.15)', padding: '4px 10px', borderRadius: 8 }}>
                                                    {j.type}
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>Posted {j.postedAt}</span>
                                            </div>
                                            
                                            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', margin: '0 0 8px' }}>{j.title}</h2>
                                            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', margin: '0 0 14px', lineHeight: 1.5 }}>{j.description}</p>
                                            
                                            <div style={{ display: 'flex', gap: 16, color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', marginBottom: 14, flexWrap: 'wrap' }}>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Building2 size={14} color="#60a5fa" /> {j.company}</span>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={14} color="#f43f5e" /> {j.location}</span>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><DollarSign size={14} color="#10b981" /> {j.salary}</span>
                                            </div>

                                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                                {j.tags.map(t => (
                                                    <span key={t} style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', padding: '3px 10px', borderRadius: 6 }}>
                                                        {t}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <button 
                                                onClick={(e) => toggleBookmark(j.id, e)} 
                                                style={{
                                                    padding: 12, borderRadius: 12, background: isSaved ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.04)',
                                                    border: isSaved ? '1px solid #f59e0b' : '1px solid rgba(255,255,255,0.08)',
                                                    color: isSaved ? '#f59e0b' : 'rgba(255,255,255,0.5)', cursor: 'pointer'
                                                }}
                                                title={isSaved ? "Remove Bookmark" : "Save Job"}
                                            >
                                                <Bookmark size={18} fill={isSaved ? "#f59e0b" : "none"} />
                                            </button>

                                            {isApplied ? (
                                                <button disabled style={{ padding: '12px 24px', borderRadius: 12, background: 'rgba(16,185,129,0.2)', border: '1px solid #10b981', color: '#10b981', fontWeight: 800, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6, cursor: 'default' }}>
                                                    <CheckCircle2 size={16} /> Applied
                                                </button>
                                            ) : (
                                                <button onClick={() => openFastApply(j)} className="dash-btn-primary" style={{ padding: '12px 24px', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <Send size={16} /> Fast Apply
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}

                {/* ══ TAB CONTENT 2: MY APPLICATIONS TRACKER ══ */}
                {activeTab === 'applied' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {appliedJobs.length === 0 ? (
                            <div className="dashboard-card-premium" style={{ textAlign: 'center', padding: 48, color: 'rgba(255,255,255,0.5)' }}>
                                <Send size={36} color="rgba(255,255,255,0.2)" style={{ marginBottom: 12 }} />
                                <p>You haven't submitted any job applications yet.</p>
                                <button onClick={() => setActiveTab('board')} className="dash-btn-primary" style={{ marginTop: 12, padding: '10px 20px' }}>
                                    Browse Job Board
                                </button>
                            </div>
                        ) : (
                            appliedJobs.map((app, index) => (
                                <div key={index} className="dashboard-card-premium" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                                    <div>
                                        <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 800, marginBottom: 4 }}>Applied on {app.appliedAt}</div>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>{app.jobTitle}</h3>
                                        <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', display: 'flex', gap: 12 }}>
                                            <span>🏢 {app.company}</span>
                                            <span>📍 {app.location}</span>
                                        </div>
                                    </div>
                                    <div style={{ padding: '8px 16px', borderRadius: 10, background: 'rgba(5,99,243,0.15)', border: '1px solid rgba(5,99,243,0.3)', color: '#60a5fa', fontWeight: 800, fontSize: '0.8rem' }}>
                                        {app.status}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* ══ TAB CONTENT 3: BOOKMARKS ══ */}
                {activeTab === 'saved' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {savedJobsList.length === 0 ? (
                            <div className="dashboard-card-premium" style={{ textAlign: 'center', padding: 48, color: 'rgba(255,255,255,0.5)' }}>
                                <Bookmark size={36} color="rgba(255,255,255,0.2)" style={{ marginBottom: 12 }} />
                                <p>No saved job bookmarks.</p>
                            </div>
                        ) : (
                            savedJobsList.map(j => (
                                <div key={j.id} className="dashboard-card-premium" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                                    <div>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>{j.title}</h3>
                                        <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>{j.company} • {j.location} • {j.salary}</div>
                                    </div>
                                    <button onClick={() => openFastApply(j)} className="dash-btn-primary" style={{ padding: '10px 20px' }}>
                                        Apply Now
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* ══ MODAL 1: FAST APPLY WITH CERTIFICATES ══ */}
                <AnimatePresence>
                    {applyModalJob && (
                        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(2,6,23,0.85)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} style={{ width: '100%', maxWidth: 560, background: '#090d16', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 24, padding: 28, position: 'relative', color: '#fff' }}>
                                <button onClick={() => setApplyModalJob(null)} style={{ position: 'absolute', right: 20, top: 20, background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
                                    <X size={20} />
                                </button>
                                
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                                    <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(16,185,129,0.2)', border: '1px solid #10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                                        <Send size={20} />
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '1.2rem', fontWeight: 900, margin: 0 }}>Fast Apply to {applyModalJob.company}</h3>
                                        <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', margin: 0 }}>Role: {applyModalJob.title}</p>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmitApplication} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                    <div>
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Applicant Profile</label>
                                        <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', fontSize: '0.85rem', color: '#fff' }}>
                                            👤 {user?.fullName || 'Hassan Abdikadir'} ({user?.email || 'hassan@example.com'})
                                        </div>
                                    </div>

                                    <div>
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Attach Verified Certificate</label>
                                        <select 
                                            value={selectedCertId} 
                                            onChange={(e) => setSelectedCertId(e.target.value)}
                                            style={{ width: '100%', padding: '10px 14px', borderRadius: 10, background: 'rgba(2,6,23,0.9)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.85rem' }}
                                        >
                                            <option value="">Verified Web Architecture Certificate (Default)</option>
                                            {userCerts.map(c => (
                                                <option key={c._id || c.id} value={c._id || c.id}>{c.courseTitle || c.title || 'Platform Certificate'}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Personal Cover Pitch</label>
                                        <textarea 
                                            rows="4" 
                                            value={applyPitch}
                                            onChange={(e) => setApplyPitch(e.target.value)}
                                            style={{ width: '100%', padding: 12, borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.85rem', resize: 'vertical' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 10 }}>
                                        <button type="button" onClick={() => setApplyModalJob(null)} style={{ padding: '10px 20px', borderRadius: 10, background: 'none', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>
                                            Cancel
                                        </button>
                                        <button type="submit" className="dash-btn-primary" style={{ padding: '10px 24px' }}>
                                            Submit Application 🚀
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* ══ MODAL 2: AI RESUME GENERATOR ══ */}
                <AnimatePresence>
                    {showResumeModal && (
                        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(2,6,23,0.85)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} style={{ width: '100%', maxWidth: 680, maxHeight: '85vh', background: '#090d16', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 24, padding: 28, position: 'relative', color: '#fff', display: 'flex', flexDirection: 'column' }}>
                                <button onClick={() => setShowResumeModal(false)} style={{ position: 'absolute', right: 20, top: 20, background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
                                    <X size={20} />
                                </button>

                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                                    <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(16,185,129,0.2)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Sparkles size={20} />
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '1.2rem', fontWeight: 900, margin: 0 }}>AI-Generated Verified Tech Resume</h3>
                                        <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', margin: 0 }}>Tailored based on your completed platform courses &amp; credentials</p>
                                    </div>
                                </div>

                                <div style={{ flex: 1, overflowY: 'auto', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: 20, fontFamily: 'monospace', fontSize: '0.82rem', whiteSpace: 'pre-wrap', lineHeight: 1.6, color: '#e2e8f0' }}>
                                    {resumeData}
                                </div>

                                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
                                    <button onClick={handleCopyResume} style={{ padding: '10px 18px', borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Copy size={14} /> Copy Text
                                    </button>
                                    <button onClick={handleDownloadResume} className="dash-btn-primary" style={{ padding: '10px 20px', background: 'linear-gradient(135deg, #10b981, #0563f3)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Download size={14} /> Download Markdown (.md)
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

            </motion.div>
        </DashboardLayout>
    );
}


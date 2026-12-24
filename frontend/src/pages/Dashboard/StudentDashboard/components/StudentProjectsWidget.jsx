import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Code, ExternalLink, Star, Plus, FolderOpen, Trash2 } from 'lucide-react';
import { projectsAPI } from '../../../../services/api';
import toast from 'react-hot-toast';

const StudentProjectsWidget = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [title, setTitle] = useState('');
    const [course, setCourse] = useState('');
    const [repoUrl, setRepoUrl] = useState('');

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const res = await projectsAPI.getAll();
            const data = res.data?.data || res.data || [];
            setProjects(data);
        } catch (err) {
            console.error('Failed to load projects');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleAddProject = async (e) => {
        e.preventDefault();
        if (!title.trim() || !repoUrl.trim()) return;

        try {
            const payload = { title, course: course || 'Self Project', repoUrl };
            const res = await projectsAPI.create(payload);
            const newP = res.data?.data || res.data;

            setProjects(prev => [newP, ...prev]);
            setTitle('');
            setCourse('');
            setRepoUrl('');
            setShowAddForm(false);
            toast.success('🚀 Project added to your showcase portfolio!', { duration: 4000 });
        } catch (err) {
            toast.error('Failed to add project');
        }
    };

    const handleDeleteProject = async (id) => {
        try {
            await projectsAPI.delete(id);
            setProjects(prev => prev.filter(p => p._id !== id));
            toast.success('Project removed');
        } catch (err) {
            toast.error('Failed to remove project');
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="dashboard-card-premium"
            style={{ position: 'relative', overflow: 'hidden' }}
        >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #8b5cf6, #0563f3)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                        <Code size={18} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#fff' }}>Student Portfolio Showcase</h3>
                        <p style={{ margin: 0, fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Your course projects &amp; GitHub submissions saved in database</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    style={{
                        padding: '6px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)',
                        background: 'rgba(139,92,246,0.15)', color: '#8b5cf6', fontSize: '0.75rem', fontWeight: 800,
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4
                    }}
                >
                    <Plus size={14} /> Add Project
                </button>
            </div>

            {showAddForm && (
                <form onSubmit={handleAddProject} style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: 14, marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <input
                        type="text"
                        placeholder="Project Title (e.g. Real-Time Chat App)"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        required
                        style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.8rem', outline: 'none' }}
                    />
                    <input
                        type="text"
                        placeholder="Course Name (e.g. React Patterns)"
                        value={course}
                        onChange={e => setCourse(e.target.value)}
                        style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.8rem', outline: 'none' }}
                    />
                    <input
                        type="url"
                        placeholder="GitHub or Demo URL (https://...)"
                        value={repoUrl}
                        onChange={e => setRepoUrl(e.target.value)}
                        required
                        style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.8rem', outline: 'none' }}
                    />
                    <button type="submit" style={{ padding: '8px', borderRadius: 8, border: 'none', background: '#8b5cf6', color: '#fff', fontSize: '0.8rem', fontWeight: 800, cursor: 'pointer' }}>
                        Save Project
                    </button>
                </form>
            )}

            {loading ? (
                <div style={{ textTransform: 'none', textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '20px' }}>Loading projects...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                    {projects.map(p => (
                        <div key={p._id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff', marginBottom: 4 }}>{p.title}</div>
                                    <button onClick={() => handleDeleteProject(p._id)} style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', padding: 0 }}>
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginBottom: 10 }}>{p.course}</div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', gap: 2, color: '#f59e0b' }}>
                                    {[...Array(p.stars || 5)].map((_, i) => <Star key={i} size={11} fill="currentColor" />)}
                                </div>
                                <a href={p.repoUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: '#8b5cf6', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                                    View <ExternalLink size={12} />
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </motion.div>
    );
};

export default StudentProjectsWidget;

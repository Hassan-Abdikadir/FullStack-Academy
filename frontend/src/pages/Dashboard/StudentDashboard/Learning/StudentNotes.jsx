import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { notesAPI } from '../../../../services/api';
import { 
    BookOpen, Edit3, Plus, Search, Tag, Trash2, Save, Download, 
    Code, FileText, CheckCircle, Sparkles, Filter, ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentNotes() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedNote, setSelectedNote] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({ title: '', course: '', category: 'General', content: '', tags: '' });

    const fetchNotes = async () => {
        try {
            setLoading(true);
            const res = await notesAPI.getAll();
            const data = res.data?.data || res.data || [];
            setNotes(data);
            if (data.length > 0) {
                setSelectedNote(data[0]);
            }
        } catch (err) {
            toast.error('Failed to load notes');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotes();
    }, []);

    const handleSelectNote = (note) => {
        setSelectedNote(note);
        setIsEditing(false);
    };

    const startNewNote = async () => {
        try {
            const payload = {
                title: 'Untitled Study Note',
                course: 'General Studies',
                category: 'General',
                content: '',
                tags: ['Study'],
            };
            const res = await notesAPI.create(payload);
            const newNote = res.data?.data || res.data;
            setNotes([newNote, ...notes]);
            setSelectedNote(newNote);
            setEditForm({ 
                title: newNote.title, 
                course: newNote.course, 
                category: newNote.category, 
                content: newNote.content, 
                tags: (newNote.tags || []).join(', ') 
            });
            setIsEditing(true);
            toast.success('New note created! 📝');
        } catch (err) {
            toast.error('Failed to create note');
        }
    };

    const handleSaveNote = async () => {
        if (!selectedNote) return;
        try {
            const payload = {
                title: editForm.title || 'Untitled Note',
                course: editForm.course || 'General',
                category: editForm.category || 'General',
                content: editForm.content,
                tags: editForm.tags.split(',').map(t => t.trim()).filter(Boolean)
            };

            const res = await notesAPI.update(selectedNote._id, payload);
            const updated = res.data?.data || res.data;

            setNotes(prev => prev.map(n => n._id === updated._id ? updated : n));
            setSelectedNote(updated);
            setIsEditing(false);
            toast.success('Note saved successfully! 📝');
        } catch (err) {
            toast.error('Failed to save note');
        }
    };

    const startEdit = () => {
        if (!selectedNote) return;
        setEditForm({
            title: selectedNote.title,
            course: selectedNote.course,
            category: selectedNote.category,
            content: selectedNote.content,
            tags: selectedNote.tags ? selectedNote.tags.join(', ') : ''
        });
        setIsEditing(true);
    };

    const deleteNote = async (id) => {
        try {
            await notesAPI.delete(id);
            const filtered = notes.filter(n => n._id !== id);
            setNotes(filtered);
            if (selectedNote?._id === id) {
                setSelectedNote(filtered[0] || null);
            }
            toast.success('Note deleted');
        } catch (err) {
            toast.error('Failed to delete note');
        }
    };

    const exportAsTxt = () => {
        if (!selectedNote) return;
        const element = document.createElement("a");
        const dateStr = selectedNote.createdAt ? new Date(selectedNote.createdAt).toLocaleDateString() : '';
        const file = new Blob([`${selectedNote.title}\nCourse: ${selectedNote.course}\nDate: ${dateStr}\n\n${selectedNote.content}`], {type: 'text/plain'});
        element.href = URL.createObjectURL(file);
        element.download = `${selectedNote.title.replace(/\s+/g, '_')}.txt`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        toast.success('Downloaded note TXT file');
    };

    const filteredNotes = notes.filter(n => {
        const matchesQuery = n.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             n.content?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCat = selectedCategory === 'All' || n.category === selectedCategory;
        return matchesQuery && matchesCat;
    });

    return (
        <DashboardLayout title="My Study Notes">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(16,185,129,0.14) 0%, rgba(5,99,243,0.1) 50%, rgba(139,92,246,0.08) 100%)',
                        border: '1px solid rgba(16,185,129,0.2)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                                <FileText size={22} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#10b981', textTransform: 'uppercase', letterSpacing: '2px' }}>Knowledge Base</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Study Notebook &amp; Notes
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.92rem', maxWidth: 500, lineHeight: 1.6 }}>
                            Organize your key concepts, code snippets, and active recall takeaways across all your enrolled courses. Saved safely in your database!
                        </p>
                    </div>

                    <button onClick={startNewNote} className="dash-btn-primary" style={{ padding: '14px 24px', background: 'linear-gradient(135deg, #10b981, #0563f3)', border: 'none' }}>
                        <Plus size={18} /> New Note
                    </button>
                </motion.div>

                {/* ══ TWO-COLUMN NOTEBOOK LAYOUT ══ */}
                {loading ? (
                    <div className="premium-spinner-container">
                        <div className="premium-spinner" />
                        <p className="premium-spinner-text">Loading your study notes…</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24, alignItems: 'start' }}>

                        {/* ── LEFT: NOTES LIST SIDEBAR ── */}
                        <div className="dashboard-card-premium" style={{ padding: 20 }}>
                            <div style={{ position: 'relative', marginBottom: 16 }}>
                                <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                                <input
                                    type="text"
                                    placeholder="Search notes..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    className="dash-input"
                                    style={{ paddingLeft: 36, fontSize: '0.82rem', height: 38 }}
                                />
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 520, overflowY: 'auto', paddingRight: 4 }}>
                                {filteredNotes.length === 0 ? (
                                    <div style={{ textTransform: 'none', textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: '30px 10px', fontSize: '0.8rem' }}>
                                        No notes found.
                                    </div>
                                ) : filteredNotes.map(n => {
                                    const isActive = selectedNote?._id === n._id;
                                    const dateStr = n.createdAt ? new Date(n.createdAt).toLocaleDateString() : '';
                                    return (
                                        <div
                                            key={n._id}
                                            onClick={() => handleSelectNote(n)}
                                            style={{
                                                padding: 14, borderRadius: 14, cursor: 'pointer',
                                                background: isActive ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.02)',
                                                border: `1px solid ${isActive ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.05)'}`,
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: isActive ? '#10b981' : '#fff', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {n.title}
                                            </div>
                                            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginBottom: 8 }}>{n.course}</div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)' }}>
                                                <span>{dateStr}</span>
                                                <span style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.05)', color: '#60a5fa' }}>{n.category}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* ── RIGHT: NOTE VIEWER / EDITOR ── */}
                        <div className="dashboard-card-premium" style={{ minHeight: 560, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            {selectedNote ? (
                                <>
                                    {isEditing ? (
                                        /* EDIT FORM */
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div className="dash-section-title">Edit Study Note</div>
                                                <button onClick={handleSaveNote} className="dash-btn-primary" style={{ padding: '8px 18px', background: '#10b981' }}>
                                                    <Save size={15} /> Save Changes
                                                </button>
                                            </div>

                                            <div className="dash-form-group">
                                                <label className="dash-label">Title</label>
                                                <input type="text" className="dash-input" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} />
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                                <div className="dash-form-group">
                                                    <label className="dash-label">Course</label>
                                                    <input type="text" className="dash-input" value={editForm.course} onChange={e => setEditForm({ ...editForm, course: e.target.value })} />
                                                </div>
                                                <div className="dash-form-group">
                                                    <label className="dash-label">Category</label>
                                                    <input type="text" className="dash-input" value={editForm.category} onChange={e => setEditForm({ ...editForm, category: e.target.value })} />
                                                </div>
                                            </div>

                                            <div className="dash-form-group">
                                                <label className="dash-label">Tags (comma separated)</label>
                                                <input type="text" className="dash-input" value={editForm.tags} onChange={e => setEditForm({ ...editForm, tags: e.target.value })} />
                                            </div>

                                            <div className="dash-form-group">
                                                <label className="dash-label">Note Content</label>
                                                <textarea className="dash-input" rows={12} value={editForm.content} onChange={e => setEditForm({ ...editForm, content: e.target.value })} style={{ resize: 'vertical' }} />
                                            </div>
                                        </div>
                                    ) : (
                                        /* READ VIEW */
                                        <div>
                                            {/* Header */}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: 20, marginBottom: 20 }}>
                                                <div>
                                                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>
                                                        {selectedNote.course} · {selectedNote.category}
                                                    </div>
                                                    <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', margin: '0 0 10px' }}>{selectedNote.title}</h2>
                                                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                                        {(selectedNote.tags || []).map(t => (
                                                            <span key={t} style={{ padding: '3px 10px', borderRadius: 8, background: 'rgba(5,99,243,0.1)', border: '1px solid rgba(5,99,243,0.2)', color: '#60a5fa', fontSize: '0.72rem', fontWeight: 700 }}>
                                                                #{t}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', gap: 10 }}>
                                                    <button onClick={startEdit} className="dash-btn-outline" style={{ padding: '8px 14px', fontSize: '0.8rem' }}>
                                                        <Edit3 size={14} /> Edit
                                                    </button>
                                                    <button onClick={exportAsTxt} className="dash-btn-outline" style={{ padding: '8px 14px', fontSize: '0.8rem', color: '#60a5fa', borderColor: 'rgba(5,99,243,0.3)' }}>
                                                        <Download size={14} /> Export
                                                    </button>
                                                    <button onClick={() => deleteNote(selectedNote._id)} className="dash-btn-danger" style={{ padding: '8px 12px' }}>
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Body Content */}
                                            <div style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, whiteSpace: 'pre-wrap', minHeight: 280 }}>
                                                {selectedNote.content || <span style={{ color: 'rgba(255,255,255,0.3)', italic: 'true' }}>No content added yet. Click Edit to write your notes!</span>}
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div style={{ textTransform: 'none', textAlign: 'center', color: 'rgba(255,255,255,0.3)', margin: 'auto' }}>
                                    Select a note to view or click New Note to create one.
                                </div>
                            )}
                        </div>

                    </div>
                )}
            </motion.div>
        </DashboardLayout>
    );
}

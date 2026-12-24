import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Radio, MessageSquare, Plus, ArrowRight, UserCheck } from 'lucide-react';
import { studyRoomsAPI } from '../../../../services/api';
import toast from 'react-hot-toast';

const ONLINE_PEERS = [
    { name: 'Sara Ahmed', course: 'Advanced React', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80', streak: '7 days' },
    { name: 'Mohamed Hassan', course: 'Node.js Microservices', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80', streak: '14 days' },
    { name: 'Khadra Ali', course: 'UI/UX Masterclass', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80', streak: '5 days' },
];

const PeerStudyHub = () => {
    const [rooms, setRooms] = useState([]);
    const [joinedRoom, setJoinedRoom] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchRooms = async () => {
        try {
            setLoading(true);
            const res = await studyRoomsAPI.getAll();
            const data = res.data?.data || res.data || [];
            setRooms(data);
        } catch (err) {
            console.error('Failed to load study rooms');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    const handleJoinRoom = async (room) => {
        try {
            if (room._id) {
                await studyRoomsAPI.join(room._id);
            }
            setJoinedRoom(room.title);
            toast.success(`👥 Joined ${room.title}! Peer voice room active!`, { icon: '🎧', duration: 4000 });
        } catch (err) {
            toast.error('Failed to join study room');
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="dashboard-card-premium"
            style={{ position: 'relative', overflow: 'hidden' }}
        >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #10b981, #0563f3)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                        <Users size={18} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#fff' }}>Peer Study Rooms &amp; Collaboration</h3>
                        <p style={{ margin: 0, fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Study together with online classmates (Database Connected)</p>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', fontWeight: 900, color: '#10b981' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981', animation: 'pulse 1.5s infinite' }} /> 24 Online
                </div>
            </div>

            {/* Active Classmates Row */}
            <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10 }}>
                    Online Peers Right Now
                </div>
                <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
                    {ONLINE_PEERS.map((p, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '6px 10px', minWidth: 160 }}>
                            <div style={{ position: 'relative' }}>
                                <img src={p.avatar} alt={p.name} style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }} />
                                <span style={{ position: 'absolute', bottom: 0, right: 0, width: 8, height: 8, borderRadius: '50%', background: '#10b981', border: '1px solid #020617' }} />
                            </div>
                            <div style={{ overflow: 'hidden' }}>
                                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{p.name}</div>
                                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)' }}>🔥 {p.streak}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Live Study Rooms */}
            {loading ? (
                <div style={{ textTransform: 'none', textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '10px' }}>Loading live study rooms...</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {rooms.map((rm, i) => {
                        const isJoined = joinedRoom === rm.title;
                        const memberCount = rm.members ? rm.members.length : 1;
                        return (
                            <div key={rm._id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)', border: isJoined ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '10px 12px' }}>
                                <div>
                                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Radio size={14} color="#10b981" /> {rm.title}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
                                        Topic: {rm.topic} · {memberCount} peers active
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleJoinRoom(rm)}
                                    style={{
                                        padding: '6px 14px', borderRadius: 8, border: 'none',
                                        background: isJoined ? 'rgba(16,185,129,0.2)' : 'linear-gradient(135deg, #10b981, #0563f3)',
                                        color: isJoined ? '#10b981' : '#fff', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer'
                                    }}
                                >
                                    {isJoined ? '✓ In Room' : 'Join Room'}
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </motion.div>
    );
};

export default PeerStudyHub;

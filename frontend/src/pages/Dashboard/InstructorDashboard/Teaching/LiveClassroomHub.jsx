import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { 
    Video, Mic, MicOff, VideoOff, ScreenShare, Users, 
    Hand, MessageSquare, Sparkles, Circle, CheckCircle, BarChart2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function LiveClassroomHub() {
    const [isMicOn, setIsMicOn] = useState(true);
    const [isVideoOn, setIsVideoOn] = useState(true);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [studentsCount, setStudentsCount] = useState(48);

    const toggleMic = () => {
        setIsMicOn(!isMicOn);
        toast.success(isMicOn ? 'Microphone Muted 🔇' : 'Microphone Unmuted 🎙️');
    };

    const toggleVideo = () => {
        setIsVideoOn(!isVideoOn);
        toast.success(isVideoOn ? 'Camera Turned Off 📷' : 'Camera Active 📹');
    };

    const toggleScreen = () => {
        setIsScreenSharing(!isScreenSharing);
        toast.success(isScreenSharing ? 'Screen Share Stopped' : 'Sharing Desktop Screen 🖥️');
    };

    return (
        <DashboardLayout title="Live Virtual Classroom">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ CLASSROOM STAGE ══ */}
                <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: 24 }}>
                    
                    {/* Video Stream Stage & Controls */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div style={{
                            width: '100%', height: 440, borderRadius: 28, background: '#020617',
                            border: '1px solid rgba(255,255,255,0.1)', position: 'relative', overflow: 'hidden',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            {/* Live Badge */}
                            <div style={{ position: 'absolute', top: 20, left: 20, background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)', padding: '6px 14px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 8, color: '#ef4444', fontWeight: 800, fontSize: '0.78rem' }}>
                                <Circle size={10} fill="#ef4444" className="animate-ping" /> LIVE STREAMING
                            </div>

                            {/* Stream Content Simulation */}
                            {isVideoOn ? (
                                <div style={{ textAlign: 'center' }}>
                                    <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80" alt="Instructor Stream" style={{ width: '100%', height: 440, objectFit: 'cover', opacity: 0.85 }} />
                                    <div style={{ position: 'absolute', bottom: 20, left: 20, color: '#fff', fontSize: '1rem', fontWeight: 800, textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
                                        Full-Stack MERN Architecture: Live Lecture #4
                                    </div>
                                </div>
                            ) : (
                                <div style={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
                                    <VideoOff size={48} style={{ marginBottom: 12 }} />
                                    <div>Camera Feed Disabled</div>
                                </div>
                            )}

                            {/* Control Bar Floating */}
                            <div style={{
                                position: 'absolute', bottom: 20, display: 'flex', gap: 14,
                                background: 'rgba(10,15,29,0.85)', backdropFilter: 'blur(16px)',
                                border: '1px solid rgba(255,255,255,0.12)', padding: '10px 20px', borderRadius: 20
                            }}>
                                <button onClick={toggleMic} style={{ width: 44, height: 44, borderRadius: 14, border: 'none', background: isMicOn ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)', color: isMicOn ? '#10b981' : '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {isMicOn ? <Mic size={20} /> : <MicOff size={20} />}
                                </button>
                                <button onClick={toggleVideo} style={{ width: 44, height: 44, borderRadius: 14, border: 'none', background: isVideoOn ? 'rgba(5,99,243,0.2)' : 'rgba(239,68,68,0.2)', color: isVideoOn ? '#0563f3' : '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
                                </button>
                                <button onClick={toggleScreen} style={{ width: 44, height: 44, borderRadius: 14, border: 'none', background: isScreenSharing ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.05)', color: isScreenSharing ? '#f59e0b' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <ScreenShare size={20} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Roster & Poll Side Panel */}
                    <div className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontWeight: 800, fontSize: '0.95rem' }}>
                                <Users size={18} color="#60a5fa" />
                                <span>Students ({studentsCount})</span>
                            </div>
                            <span style={{ fontSize: '0.72rem', color: '#10b981', background: 'rgba(16,185,129,0.15)', padding: '3px 8px', borderRadius: 6, fontWeight: 700 }}>Online</span>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {['Farhan Omar', 'Amina Khalid', 'Mohamed Ali', 'Hassan Nur', 'Zahra Abdi'].map((st, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                                    <span style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 700 }}>{st}</span>
                                    {i === 0 && <Hand size={16} color="#f59e0b" title="Hand Raised" />}
                                </div>
                            ))}
                        </div>

                        <button onClick={() => toast.success('Live Poll created! 📊')} className="dash-btn-primary" style={{ padding: '12px', fontSize: '0.85rem' }}>
                            <BarChart2 size={16} /> Create Live Poll
                        </button>
                    </div>

                </div>
            </motion.div>
        </DashboardLayout>
    );
}

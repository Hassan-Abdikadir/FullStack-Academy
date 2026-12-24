import React, { useState } from 'react';
import { QrCode, Mic, Radio, Users, CheckCircle } from 'lucide-react';
import QRScannerModal from './QRScannerModal';
import VoiceSearchModal from './VoiceSearchModal';
import { triggerHaptic } from '../../utils/haptics';
import toast from 'react-hot-toast';
import './InstructorMobileTools.css';

const InstructorMobileTools = () => {
    const [showQR, setShowQR] = useState(false);
    const [showVoice, setShowVoice] = useState(false);

    const handleStartLive = () => {
        triggerHaptic('medium');
        toast.success('Live Session Launch Room initializing... 📡', { icon: '🎥' });
    };

    return (
        <>
            <div className="instructor-mobile-bar">
                <div className="inst-tool-card" onClick={() => { triggerHaptic('light'); setShowQR(true); }}>
                    <div className="inst-tool-icon">
                        <QrCode size={18} />
                    </div>
                    <div>
                        <h5 className="inst-tool-title">Take Attendance</h5>
                        <p className="inst-tool-desc">Scan student QR badge</p>
                    </div>
                </div>

                <div className="inst-tool-card" onClick={() => { triggerHaptic('light'); setShowVoice(true); }}>
                    <div className="inst-tool-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                        <Mic size={18} />
                    </div>
                    <div>
                        <h5 className="inst-tool-title">Voice Feedback</h5>
                        <p className="inst-tool-desc">Speak student grades</p>
                    </div>
                </div>

                <div className="inst-tool-card" onClick={handleStartLive}>
                    <div className="inst-tool-icon" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
                        <Radio size={18} />
                    </div>
                    <div>
                        <h5 className="inst-tool-title">Go Live Now</h5>
                        <p className="inst-tool-desc">Launch mobile stream</p>
                    </div>
                </div>
            </div>

            <QRScannerModal isOpen={showQR} onClose={() => setShowQR(false)} />
            <VoiceSearchModal isOpen={showVoice} onClose={() => setShowVoice(false)} onSearch={(txt) => toast.success(`Voice note saved: "${txt}"`)} />
        </>
    );
};

export default InstructorMobileTools;

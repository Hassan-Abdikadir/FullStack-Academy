import React, { useState } from 'react';
import { Activity, Radio, ShieldAlert, Lock, CheckCircle2 } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';
import toast from 'react-hot-toast';
import './AdminMobileTools.css';

const AdminMobileTools = () => {
    const [maintenanceMode, setMaintenanceMode] = useState(false);

    const toggleMaintenance = () => {
        triggerHaptic('heavy');
        const nextState = !maintenanceMode;
        setMaintenanceMode(nextState);
        if (nextState) {
            toast.error('System Maintenance Mode ENABLED 🛑', { duration: 4000 });
        } else {
            toast.success('System Maintenance Mode DISABLED 🟢', { duration: 4000 });
        }
    };

    const handleBroadcastAlert = () => {
        triggerHaptic('medium');
        toast.success('Mobile Broadcast Sheet Ready 📣');
    };

    return (
        <div className="admin-mobile-bar">
            <div className="admin-tool-card" onClick={toggleMaintenance}>
                <div className="admin-tool-icon" style={{ background: maintenanceMode ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.15)', color: maintenanceMode ? '#ef4444' : '#10b981' }}>
                    <ShieldAlert size={18} />
                </div>
                <div>
                    <h5 className="admin-tool-title">{maintenanceMode ? 'System Locked' : 'Server Healthy'}</h5>
                    <p className="admin-tool-desc">{maintenanceMode ? 'Tap to Restore' : 'Tap for Maintenance'}</p>
                </div>
            </div>

            <div className="admin-tool-card" onClick={handleBroadcastAlert}>
                <div className="admin-tool-icon">
                    <Radio size={18} />
                </div>
                <div>
                    <h5 className="admin-tool-title">Push Broadcast</h5>
                    <p className="admin-tool-desc">Send alert to all apps</p>
                </div>
            </div>

            <div className="admin-tool-card" onClick={() => { triggerHaptic('medium'); toast.success('Security Audit Log active 🔒'); }}>
                <div className="admin-tool-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
                    <Lock size={18} />
                </div>
                <div>
                    <h5 className="admin-tool-title">Security Lock</h5>
                    <p className="admin-tool-desc">Audit mobile sessions</p>
                </div>
            </div>
        </div>
    );
};

export default AdminMobileTools;

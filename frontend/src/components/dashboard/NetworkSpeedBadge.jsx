import React, { useState, useEffect } from 'react';
import { Wifi, SignalLow, SignalMedium, SignalHigh } from 'lucide-react';
import toast from 'react-hot-toast';

const NetworkSpeedBadge = () => {
    const [netInfo, setNetInfo] = useState({ effectiveType: '4g', rtt: 50, saveData: false });

    useEffect(() => {
        const updateNetworkInfo = () => {
            if (navigator.connection) {
                const { effectiveType, rtt, saveData } = navigator.connection;
                setNetInfo({ effectiveType: effectiveType || '4g', rtt: rtt || 50, saveData: !!saveData });

                if (effectiveType === '2g' || effectiveType === 'slow-2g') {
                    toast('Slow connection detected ⚠️ Switch to Audio-Only Mode to save data!', { icon: '📶' });
                }
            }
        };

        updateNetworkInfo();
        if (navigator.connection) {
            navigator.connection.addEventListener('change', updateNetworkInfo);
            return () => navigator.connection.removeEventListener('change', updateNetworkInfo);
        }
    }, []);

    const getIcon = () => {
        if (netInfo.effectiveType === '2g' || netInfo.effectiveType === 'slow-2g') {
            return <SignalLow size={14} color="#ef4444" />;
        }
        if (netInfo.effectiveType === '3g') {
            return <SignalMedium size={14} color="#f59e0b" />;
        }
        return <Wifi size={14} color="#10b981" />;
    };

    return (
        <div
            title={`Connection: ${netInfo.effectiveType.toUpperCase()} (${netInfo.rtt}ms)`}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 10px',
                borderRadius: 20,
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '0.68rem',
                fontWeight: 800,
                color: 'rgba(255, 255, 255, 0.7)',
                whiteSpace: 'nowrap',
            }}
        >
            {getIcon()}
            <span className="ld-qa-label">{netInfo.effectiveType.toUpperCase()}</span>
        </div>
    );
};

export default NetworkSpeedBadge;

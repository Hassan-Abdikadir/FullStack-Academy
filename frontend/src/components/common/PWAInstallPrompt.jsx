import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Sparkles } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';
import './PWAInstallPrompt.css';

const PWAInstallPrompt = () => {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [showBanner, setShowBanner] = useState(false);
    const [isIOS, setIsIOS] = useState(false);

    useEffect(() => {
        // Detect iOS
        const isIosDevice = /ipad|iphone|ipod/i.test(navigator.userAgent) && !window.MSStream;
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

        if (isIosDevice && !isStandalone) {
            setIsIOS(true);
            const dismissed = localStorage.getItem('pwa_ios_dismissed');
            if (!dismissed) {
                setShowBanner(true);
            }
        }

        // Chrome / Android beforeinstallprompt event
        const handleBeforeInstallPrompt = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            const dismissed = localStorage.getItem('pwa_banner_dismissed');
            if (!dismissed) {
                setShowBanner(true);
            }
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        };
    }, []);

    const handleInstallClick = async () => {
        triggerHaptic('success');
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                setShowBanner(false);
            }
            setDeferredPrompt(null);
        } else if (isIOS) {
            alert('To install on iPhone/iPad: Tap the Share button in Safari and select "Add to Home Screen" 📲');
            handleDismiss();
        }
    };

    const handleDismiss = () => {
        triggerHaptic('light');
        setShowBanner(false);
        if (isIOS) {
            localStorage.setItem('pwa_ios_dismissed', 'true');
        } else {
            localStorage.setItem('pwa_banner_dismissed', 'true');
        }
    };

    if (!showBanner) return null;

    return (
        <div className="pwa-install-banner">
            <div className="pwa-icon-wrap">
                <img src="/src/assets/digital-image.png" alt="App Icon" className="pwa-icon-img" />
            </div>
            <div className="pwa-info">
                <h4 className="pwa-title">
                    <span>FullStack App</span>
                    <Sparkles size={13} style={{ color: '#f59e0b' }} />
                </h4>
                <p className="pwa-desc">
                    {isIOS ? 'Tap Share & Add to Home Screen for native experience!' : 'Install on home screen for fast mobile learning!'}
                </p>
            </div>
            <div className="pwa-actions">
                <button className="pwa-btn-install" onClick={handleInstallClick}>
                    <Download size={14} /> Install
                </button>
                <button className="pwa-btn-close" onClick={handleDismiss} title="Dismiss">
                    <X size={16} />
                </button>
            </div>
        </div>
    );
};

export default PWAInstallPrompt;

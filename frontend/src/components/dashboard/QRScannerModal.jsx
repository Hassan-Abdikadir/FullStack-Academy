import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, X, Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import { triggerHaptic } from '../../utils/haptics';
import './QRScannerModal.css';

const dropdownVariant = {
    hidden: { opacity: 0, y: -8, scale: 0.96 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 380, damping: 28 } },
    exit: { opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.15 } },
};

const QRScannerModal = ({ isOpen, onClose }) => {
    const videoRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        let stream = null;
        const startCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'environment' }
                });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.warn('Camera access denied or unequipped:', err);
                toast.error('Camera permissions required for QR Scanner.');
            }
        };

        startCamera();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="qr-dropdown-card"
                    variants={dropdownVariant}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    style={{
                        position: 'absolute',
                        top: 48,
                        right: 0,
                        width: 320,
                        background: 'rgba(7, 12, 38, 0.98)',
                        backdropFilter: 'blur(32px)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        borderRadius: 20,
                        padding: '18px',
                        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8), 0 0 25px rgba(5, 99, 243, 0.2)',
                        zIndex: 1000,
                        textAlign: 'center'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <QrCode size={18} color="#3b82f6" />
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', margin: 0 }}>QR Code Scanner</h4>
                        </div>
                        <button
                            className="no-gradient"
                            onClick={onClose}
                            style={{
                                background: 'rgba(255,255,255,0.05)', border: 'none',
                                borderRadius: 8, width: 26, height: 26,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'rgba(255,255,255,0.5)', cursor: 'pointer'
                            }}
                        >
                            <X size={14} />
                        </button>
                    </div>

                    <div className="qr-viewfinder" style={{ height: 180, margin: '8px 0 12px' }}>
                        <video ref={videoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <div className="qr-scan-line" />
                    </div>

                    <p style={{ fontSize: '0.73rem', color: 'rgba(255,255,255,0.5)', margin: 0, lineHeight: 1.3 }}>
                        Point camera at course QR code or certificate barcode to scan automatically.
                    </p>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default QRScannerModal;

import React from 'react';
import { X, Share2, Copy, Check, MessageSquare, Linkedin, Twitter, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { triggerHaptic } from '../../utils/haptics';
import './SocialShareModal.css';

const SocialShareModal = ({ isOpen, onClose, title = 'FullStack Certificate', url = window.location.href }) => {
    if (!isOpen) return null;

    const encodedTitle = encodeURIComponent(`I just completed "${title}" on FullStack Academy! 🎓🚀 Check it out:`);
    const encodedUrl = encodeURIComponent(url);

    const shareLinks = [
        {
            name: 'WhatsApp',
            bg: '#25D366',
            icon: <MessageSquare size={20} />,
            link: `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`
        },
        {
            name: 'LinkedIn',
            bg: '#0A66C2',
            icon: <Linkedin size={20} />,
            link: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
        },
        {
            name: 'X / Twitter',
            bg: '#1DA1F2',
            icon: <Twitter size={20} />,
            link: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`
        },
        {
            name: 'Telegram',
            bg: '#0088cc',
            icon: <Send size={20} />,
            link: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`
        }
    ];

    const copyToClipboard = () => {
        triggerHaptic('success');
        navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard! 📋');
    };

    return (
        <div className="share-modal-overlay" onClick={onClose}>
            <div className="share-modal-box" onClick={e => e.stopPropagation()}>
                <div className="share-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Share2 size={20} color="#3b82f6" />
                        <h3 className="share-title">Share Achievement</h3>
                    </div>
                    <button className="no-gradient" onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: 0 }}>
                        <X size={20} />
                    </button>
                </div>

                <div className="share-grid">
                    {shareLinks.map(s => (
                        <a
                            key={s.name}
                            href={s.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="share-item-btn"
                            onClick={() => triggerHaptic('light')}
                        >
                            <div className="share-icon-circle" style={{ background: s.bg }}>
                                {s.icon}
                            </div>
                            <span>{s.name}</span>
                        </a>
                    ))}
                </div>

                <div className="share-link-input-group">
                    <input className="share-link-input" readOnly value={url} />
                    <button className="dash-btn-primary" onClick={copyToClipboard} style={{ height: 36, padding: '0 12px', fontSize: '0.78rem' }}>
                        <Copy size={14} /> Copy
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SocialShareModal;

import React, { useState } from 'react';
import { ShieldAlert, Copy, Check, Key, Download, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function RecoveryKeyModal({ isOpen, recoveryKey, onProceed }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (recoveryKey) {
      navigator.clipboard.writeText(recoveryKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([
      `===========================================\n` +
      `FULLSTACK ACADEMY - EMERGENCY RECOVERY KEY\n` +
      `===========================================\n\n` +
      `Master Recovery Key: ${recoveryKey}\n` +
      `Created At: ${new Date().toLocaleString()}\n\n` +
      `IMPORTANT:\n` +
      `Keep this key stored in a secure location. You can use this key to\n` +
      `recover your account if you lose access to your password or biometric device.\n`
    ], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `FullStack_Recovery_Key_${recoveryKey.replace(/-/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(6, 11, 24, 0.88)', backdropFilter: 'blur(16px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ duration: 0.3 }}
          style={{
            background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.98), rgba(30, 41, 59, 0.98))',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            boxShadow: '0 25px 50px -12px rgba(245, 158, 11, 0.25)',
            borderRadius: '24px', width: '100%', maxWidth: '480px', overflow: 'hidden', position: 'relative'
          }}
        >
          {/* Header */}
          <div style={{
            padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex', alignItems: 'center', gap: '12px',
            background: 'rgba(245, 158, 11, 0.08)'
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '12px',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
            }}>
              <ShieldAlert size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc' }}>
                Save Your Master Recovery Key
              </h3>
              <p style={{ margin: 0, fontSize: '0.75rem', color: '#fcd34d' }}>
                Critical Emergency Account Backup
              </p>
            </div>
          </div>

          <div style={{ padding: '1.5rem' }}>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: '1.5', margin: '0 0 1.25rem 0' }}>
              Your account has been configured with Biometric Security. If you ever lose access to your phone camera or fingerprint sensor, this <strong>Master Recovery Key</strong> is the ONLY way to regain access to your account.
            </p>

            {/* Key Box */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.8)', border: '1px dashed rgba(245, 158, 11, 0.4)',
              borderRadius: '16px', padding: '1.25rem', textAlign: 'center', marginBottom: '1.25rem',
              position: 'relative'
            }}>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#94a3b8', marginBottom: '6px' }}>
                <Key size={12} style={{ display: 'inline', marginRight: 4 }} /> Master Emergency Key
              </div>
              <div style={{
                fontFamily: 'monospace', fontSize: '1.3rem', fontWeight: 900, letterSpacing: '2px',
                color: '#fbbf24', wordBreak: 'break-all', margin: '6px 0'
              }}>
                {recoveryKey || 'FA-8K92-M402-99KA'}
              </div>
            </div>

            {/* Action Buttons for Key */}
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <button
                onClick={handleCopy}
                style={{
                  flex: 1, padding: '0.75rem', borderRadius: '10px',
                  background: copied ? 'rgba(52, 211, 153, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                  border: `1px solid ${copied ? 'rgba(52, 211, 153, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`,
                  color: copied ? '#34d399' : '#f8fafc', fontWeight: 700, fontSize: '0.82rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer'
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied to Clipboard!' : 'Copy Key'}
              </button>
              <button
                onClick={handleDownload}
                style={{
                  flex: 1, padding: '0.75rem', borderRadius: '10px',
                  background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)',
                  color: '#fbbf24', fontWeight: 700, fontSize: '0.82rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer'
                }}
              >
                <Download size={16} /> Download TXT Backup
              </button>
            </div>

            <button
              onClick={onProceed}
              style={{
                width: '100%', padding: '0.9rem', borderRadius: '12px', border: 'none',
                background: 'linear-gradient(135deg, #0695fa, #7c3aed)',
                color: '#fff', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                boxShadow: '0 4px 15px rgba(6, 149, 250, 0.3)'
              }}
            >
              I Have Saved My Recovery Key <ArrowRight size={18} />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default RecoveryKeyModal;

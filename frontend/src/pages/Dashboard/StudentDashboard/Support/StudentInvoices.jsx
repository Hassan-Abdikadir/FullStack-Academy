import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { 
    CreditCard, FileText, Download, CheckCircle, Clock, 
    Search, ShieldCheck, Printer, ArrowUpRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentInvoices() {
    const [invoices, setInvoices] = useState([
        {
            id: 'INV-2026-0891',
            item: 'Full-Stack MERN Architecture 2026 Masterclass',
            amount: 89.99,
            date: '2026-08-01',
            paymentMethod: 'Visa •••• 4242',
            status: 'paid'
        },
        {
            id: 'INV-2026-0742',
            item: 'AI & Neural Networks with Python & PyTorch',
            amount: 94.99,
            date: '2026-07-15',
            paymentMethod: 'Mastercard •••• 8812',
            status: 'paid'
        },
        {
            id: 'INV-2026-0605',
            item: 'FullStack Pro Annual Subscription',
            amount: 299.00,
            date: '2026-06-01',
            paymentMethod: 'PayPal (user@domain.com)',
            status: 'paid'
        }
    ]);

    const handleDownloadReceipt = (invId) => {
        toast.success(`Generated official PDF invoice: ${invId}`, { icon: '📄' });
    };

    return (
        <DashboardLayout title="Payment Receipts & Invoices">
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
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#10b981', textTransform: 'uppercase', letterSpacing: '2px' }}>Billing Statements</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Invoices &amp; Receipts
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.92rem', maxWidth: 500, lineHeight: 1.6 }}>
                            Download tax receipts, transaction breakdowns, and payment history for all your course purchases.
                        </p>
                    </div>

                    <div style={{ padding: '16px 24px', borderRadius: 20, background: 'rgba(2,6,23,0.5)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#10b981' }}>${invoices.reduce((a, b) => a + b.amount, 0).toFixed(2)}</div>
                        <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>TOTAL INVESTED</div>
                    </div>
                </motion.div>

                {/* ══ INVOICE TABLE ══ */}
                <div className="dashboard-card-premium">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                        <div className="dash-section-title">Transaction History</div>
                        <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)' }}>Showing {invoices.length} transactions</span>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                                    <th style={{ padding: '14px 16px', fontWeight: 700 }}>Invoice ID</th>
                                    <th style={{ padding: '14px 16px', fontWeight: 700 }}>Description</th>
                                    <th style={{ padding: '14px 16px', fontWeight: 700 }}>Date</th>
                                    <th style={{ padding: '14px 16px', fontWeight: 700 }}>Payment Method</th>
                                    <th style={{ padding: '14px 16px', fontWeight: 700 }}>Amount</th>
                                    <th style={{ padding: '14px 16px', fontWeight: 700, textAlign: 'right' }}>Receipt</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map(inv => (
                                    <tr key={inv.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                        <td style={{ padding: '16px', fontSize: '0.85rem', fontWeight: 800, color: '#60a5fa' }}>{inv.id}</td>
                                        <td style={{ padding: '16px', fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>{inv.item}</td>
                                        <td style={{ padding: '16px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>{inv.date}</td>
                                        <td style={{ padding: '16px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>{inv.paymentMethod}</td>
                                        <td style={{ padding: '16px', fontSize: '0.95rem', fontWeight: 900, color: '#10b981' }}>${inv.amount.toFixed(2)}</td>
                                        <td style={{ padding: '16px', textAlign: 'right' }}>
                                            <button onClick={() => handleDownloadReceipt(inv.id)} className="dash-btn-outline" style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                <Download size={13} /> PDF
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        </DashboardLayout>
    );
}

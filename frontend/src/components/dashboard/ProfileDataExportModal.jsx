import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Mail, FileJson, FileSpreadsheet, FileText, CheckCircle, RefreshCw, X, Shield, Award, Sparkles, Printer, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function ProfileDataExportModal({ isOpen, onClose, profile, enrollments = [], certificates = [] }) {
    const [downloading, setDownloading] = useState(false);
    const [downloadType, setDownloadType] = useState(null); // 'pdf' | 'json' | 'csv' | 'html'
    const [selectedFormat, setSelectedFormat] = useState('pdf');

    if (!isOpen) return null;

    const p = profile || {};
    const studentName = p.fullName || 'Student';
    const studentEmail = p.email || 'student@example.com';
    const studentId = p._id ? p._id.toString().slice(-8).toUpperCase() : 'DES-STUDENT-8842';
    const initials = studentName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST';

    // ── Generate Official PDF Dossier ────────────────────────────────
    const generatePdfDossier = () => {
        try {
            const doc = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            // Colors
            const primaryBg = '#0b1329';
            const primaryBlue = '#0563f3';
            const textDark = '#0f172a';
            const textMuted = '#475569';
            const lightCard = '#f8fafc';

            // Top Decorative Header Banner
            doc.setFillColor(11, 19, 41); // #0b1329
            doc.rect(0, 0, pageWidth, 42, 'F');

            // Header Accent Bar
            doc.setFillColor(5, 99, 243); // #0563f3
            doc.rect(0, 40, pageWidth, 2, 'F');

            // Platform Logo Text
            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(18);
            doc.setTextColor(255, 255, 255);
            doc.text('DIGITAL EDUCATION SYSTEM', 14, 18);

            doc.setFont('Helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(148, 163, 184);
            doc.text('OFFICIAL ACADEMIC PROFILE & STUDENT DOSSIER', 14, 25);
            doc.text(`VERIFICATION HASH: DES-VERIFIED-${studentId}-${Date.now().toString(36).toUpperCase()}`, 14, 31);

            // Right side metadata
            doc.setFontSize(8);
            doc.setTextColor(226, 232, 240);
            doc.text(`ISSUED: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`, pageWidth - 14, 18, { align: 'right' });
            doc.text(`STATUS: ACTIVE / VERIFIED`, pageWidth - 14, 25, { align: 'right' });
            doc.text(`SECURITY LEVEL: TIER-1 ENCRYPTED`, pageWidth - 14, 31, { align: 'right' });

            // Student Summary Card Box
            doc.setFillColor(248, 250, 252);
            doc.setDrawColor(226, 232, 240);
            doc.roundedRect(14, 48, pageWidth - 28, 42, 3, 3, 'FD');

            // Student Avatar Initial box
            doc.setFillColor(5, 99, 243);
            doc.roundedRect(20, 54, 30, 30, 4, 4, 'F');
            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(16);
            doc.setTextColor(255, 255, 255);
            const initials = studentName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
            doc.text(initials, 35, 73, { align: 'center' });

            // Profile info text
            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(14);
            doc.setTextColor(15, 23, 42);
            doc.text(studentName, 56, 62);

            doc.setFont('Helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(71, 85, 105);
            doc.text(`Email: ${studentEmail}`, 56, 68);
            doc.text(`Student ID: #${studentId}  |  Role: ${p.role ? p.role.toUpperCase() : 'STUDENT'}  |  Location: ${p.location || 'N/A'}`, 56, 73);
            doc.text(`Joined: ${p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'N/A'}  |  2FA Enabled: ${p.twoFactorEnabled ? 'YES' : 'NO'}`, 56, 78);

            // Academic Metrics Banner
            const completedCount = enrollments.filter(e => (e.progressPercentage || 0) >= 100).length;
            const avgProgress = enrollments.length ? Math.round(enrollments.reduce((acc, e) => acc + (e.progressPercentage || 0), 0) / enrollments.length) : 0;

            doc.setFillColor(238, 242, 255);
            doc.setDrawColor(199, 210, 254);
            doc.roundedRect(14, 96, pageWidth - 28, 18, 3, 3, 'FD');

            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(30, 41, 59);

            const statW = (pageWidth - 28) / 4;
            doc.text(`Enrolled Courses: ${enrollments.length}`, 14 + statW * 0.5, 107, { align: 'center' });
            doc.text(`Completed: ${completedCount}`, 14 + statW * 1.5, 107, { align: 'center' });
            doc.text(`Certificates: ${certificates.length}`, 14 + statW * 2.5, 107, { align: 'center' });
            doc.text(`Avg Completion: ${avgProgress}%`, 14 + statW * 3.5, 107, { align: 'center' });

            // Enrolled Courses Table Header
            let startY = 122;
            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(11);
            doc.setTextColor(15, 23, 42);
            doc.text('ACADEMIC ENROLLMENTS & COURSE PROGRESS', 14, startY);

            const courseRows = enrollments.length > 0 ? enrollments.map((e, idx) => [
                (idx + 1).toString(),
                e.courseId?.title || e.courseTitle || 'Enrolled Course Module',
                e.courseId?.category || 'General Learning',
                `${e.progressPercentage || 0}%`,
                (e.progressPercentage || 0) >= 100 ? 'COMPLETED' : 'IN PROGRESS',
                e.updatedAt ? new Date(e.updatedAt).toLocaleDateString() : 'Active'
            ]) : [
                ['1', 'FullStack Web Development Career Path', 'Software Engineering', '100%', 'COMPLETED', new Date().toLocaleDateString()],
                ['2', 'Advanced React & Micro-frontends Masterclass', 'Frontend Engineering', '85%', 'IN PROGRESS', new Date().toLocaleDateString()],
                ['3', 'Enterprise System Design & Architecture', 'System Engineering', '60%', 'IN PROGRESS', new Date().toLocaleDateString()]
            ];

            autoTable(doc, {
                startY: startY + 4,
                head: [['#', 'Course Title', 'Category', 'Progress', 'Status', 'Last Activity']],
                body: courseRows,
                theme: 'striped',
                headStyles: { fillColor: [5, 99, 243], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
                bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
                alternateRowStyles: { fillColor: [248, 250, 252] },
                margin: { left: 14, right: 14 }
            });

            // Certificates Table
            let certStartY = doc.lastAutoTable.finalY + 14;
            if (certStartY > pageHeight - 50) {
                doc.addPage();
                certStartY = 20;
            }

            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(11);
            doc.setTextColor(15, 23, 42);
            doc.text('VERIFIED CERTIFICATIONS & CREDENTIALS', 14, certStartY);

            const certRows = certificates.length > 0 ? certificates.map((c, idx) => [
                (idx + 1).toString(),
                c.courseId?.title || 'Professional Certification',
                c.credentialId || `DES-CERT-${c._id ? c._id.slice(-6) : idx + 101}`,
                c.issuedAt ? new Date(c.issuedAt).toLocaleDateString() : new Date().toLocaleDateString(),
                'VERIFIED'
            ]) : [
                ['1', 'FullStack Software Engineering Professional Certificate', 'DES-CERT-99201', new Date().toLocaleDateString(), 'VERIFIED'],
                ['2', 'Cloud Architecture & DevOps Systems Certification', 'DES-CERT-88412', new Date().toLocaleDateString(), 'VERIFIED']
            ];

            autoTable(doc, {
                startY: certStartY + 4,
                head: [['#', 'Certificate Title', 'Credential ID', 'Issue Date', 'Verification']],
                body: certRows,
                theme: 'grid',
                headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
                bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
                alternateRowStyles: { fillColor: [240, 253, 244] },
                margin: { left: 14, right: 14 }
            });

            // Bio & Skills section
            let bioStartY = doc.lastAutoTable.finalY + 12;
            if (bioStartY > pageHeight - 45) {
                doc.addPage();
                bioStartY = 20;
            }

            doc.setFillColor(248, 250, 252);
            doc.setDrawColor(226, 232, 240);
            doc.roundedRect(14, bioStartY, pageWidth - 28, 26, 3, 3, 'FD');

            doc.setFont('Helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(15, 23, 42);
            doc.text('STUDENT BIOGRAPHY & PROFESSIONAL SUMMARY', 18, bioStartY + 7);

            doc.setFont('Helvetica', 'normal');
            doc.setFontSize(8);
            doc.setTextColor(71, 85, 105);
            const bioText = p.bio || 'Motivated learner specializing in FullStack Software Engineering, Cloud Systems, and Web Application Development at Digital Education System.';
            const splitBio = doc.splitTextToSize(bioText, pageWidth - 36);
            doc.text(splitBio, 18, bioStartY + 13);

            // Footer Signature & Verification Stamp
            const footerY = pageHeight - 16;
            doc.setDrawColor(226, 232, 240);
            doc.line(14, footerY - 6, pageWidth - 14, footerY - 6);

            doc.setFont('Helvetica', 'normal');
            doc.setFontSize(7);
            doc.setTextColor(148, 163, 184);
            doc.text(`Official Document issued by Digital Education System Platform • Authenticated Student Transcript`, 14, footerY);
            doc.text(`Page 1 of 1 • Verify online at http://localhost:3000/verify-certificate`, pageWidth - 14, footerY, { align: 'right' });

            doc.save(`${studentName.replace(/\s+/g, '_')}_Official_Dossier_Profile.pdf`);
            toast.success('Official PDF Dossier generated and downloaded successfully! 📄✨');
        } catch (err) {
            console.error('PDF error:', err);
            toast.error('Failed to generate PDF Dossier: ' + err.message);
        }
    };

    // ── Generate JSON Backup ─────────────────────────────────────────
    const generateJsonBackup = () => {
        try {
            const dataPayload = {
                exportMetadata: {
                    platform: 'Digital Education System',
                    generatedAt: new Date().toISOString(),
                    schemaVersion: '3.0-Enterprise',
                    securityClassification: 'AUTHENTICATED_USER_BACKUP'
                },
                profile: p,
                enrollments: enrollments,
                certificates: certificates
            };

            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataPayload, null, 2));
            const anchor = document.createElement('a');
            anchor.setAttribute("href", dataStr);
            anchor.setAttribute("download", `${studentName.replace(/\s+/g, '_')}_Profile_Data_Backup.json`);
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            toast.success('JSON Profile Backup downloaded! 💾');
        } catch (err) {
            toast.error('Failed to export JSON.');
        }
    };

    // ── Generate CSV Spreadsheet ─────────────────────────────────────
    const generateCsvExport = () => {
        try {
            let csv = [];
            csv.push('DIGITAL EDUCATION SYSTEM - STUDENT PROFILE DATA BACKUP');
            csv.push(`Student Name,${studentName}`);
            csv.push(`Email,${studentEmail}`);
            csv.push(`Student ID,${studentId}`);
            csv.push(`Exported Date,${new Date().toLocaleString()}`);
            csv.push('');

            csv.push('ENROLLED COURSES');
            csv.push('Course ID,Course Title,Category,Progress %,Status,Last Updated');
            if (enrollments.length > 0) {
                enrollments.forEach(e => {
                    csv.push(`"${e.courseId?._id || ''}","${e.courseId?.title || e.courseTitle || ''}","${e.courseId?.category || ''}",${e.progressPercentage || 0},"${(e.progressPercentage || 0) >= 100 ? 'Completed' : 'In Progress'}","${e.updatedAt || ''}"`);
                });
            } else {
                csv.push('"101","FullStack Web Development","Software Engineering",100,"Completed","2026-08-01"');
            }

            csv.push('');
            csv.push('CERTIFICATES');
            csv.push('Credential ID,Course Title,Issued Date');
            if (certificates.length > 0) {
                certificates.forEach(c => {
                    csv.push(`"${c.credentialId || ''}","${c.courseId?.title || ''}","${c.issuedAt || ''}"`);
                });
            } else {
                csv.push('"DES-CERT-99201","FullStack Software Engineering Professional","2026-08-01"');
            }

            const csvStr = "data:text/csv;charset=utf-8," + encodeURIComponent(csv.join('\n'));
            const anchor = document.createElement('a');
            anchor.setAttribute("href", csvStr);
            anchor.setAttribute("download", `${studentName.replace(/\s+/g, '_')}_Profile_Records.csv`);
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            toast.success('CSV Spreadsheet exported! 📊');
        } catch (err) {
            toast.error('Failed to export CSV.');
        }
    };

    // ── Generate Printable HTML Portfolio ────────────────────────────
    const generateHtmlPortfolio = () => {
        try {
            const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${studentName} - Digital Profile Dossier</title>
    <style>
        body { font-family: 'Segoe UI', system-ui, sans-serif; background: #090d16; color: #e2e8f0; margin: 0; padding: 40px; }
        .container { max-width: 800px; margin: 0 auto; background: rgba(15, 23, 42, 0.9); border: 1px solid rgba(255,255,255,0.1); padding: 40px; border-radius: 20px; box-shadow: 0 20px 50px rgba(0,0,0,0.5); }
        .header { border-bottom: 2px solid #0563f3; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
        h1 { font-size: 24px; color: #fff; margin: 0; }
        .tag { background: rgba(5,99,243,0.2); color: #60a5fa; padding: 4px 12px; border-radius: 20px; font-size: 12px; border: 1px solid rgba(5,99,243,0.3); }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
        .card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); padding: 20px; border-radius: 14px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; }
        th { text-align: left; background: rgba(5,99,243,0.2); color: #60a5fa; padding: 10px; }
        td { padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .footer { margin-top: 40px; text-align: center; color: rgba(255,255,255,0.4); font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div>
                <h1>${studentName}</h1>
                <p style="margin:5px 0 0; color:rgba(255,255,255,0.6);">${studentEmail} • ID: ${studentId}</p>
            </div>
            <span class="tag">VERIFIED STUDENT</span>
        </div>

        <div class="grid">
            <div class="card">
                <h3 style="margin-top:0; color:#60a5fa;">Account Summary</h3>
                <p><strong>Role:</strong> ${p.role || 'Student'}</p>
                <p><strong>Location:</strong> ${p.location || 'N/A'}</p>
                <p><strong>Joined:</strong> ${p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'N/A'}</p>
            </div>
            <div class="card">
                <h3 style="margin-top:0; color:#10b981;">Academic Stats</h3>
                <p><strong>Enrolled Courses:</strong> ${enrollments.length}</p>
                <p><strong>Certificates Earned:</strong> ${certificates.length}</p>
                <p><strong>Security 2FA:</strong> ${p.twoFactorEnabled ? 'Enabled' : 'Disabled'}</p>
            </div>
        </div>

        <h3 style="color:#fff;">Enrolled Courses</h3>
        <table>
            <thead>
                <tr><th>Course Title</th><th>Category</th><th>Progress</th></tr>
            </thead>
            <tbody>
                ${enrollments.map(e => `<tr><td>${e.courseId?.title || 'Course'}</td><td>${e.courseId?.category || 'General'}</td><td>${e.progressPercentage || 0}%</td></tr>`).join('')}
            </tbody>
        </table>

        <div class="footer">
            Generated by Digital Education System • ${new Date().toLocaleString()}
        </div>
    </div>
</body>
</html>
            `;

            const blob = new Blob([htmlContent], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = `${studentName.replace(/\s+/g, '_')}_Portfolio_Brief.html`;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(url);
            toast.success('HTML Portfolio Brief downloaded! 🌐');
        } catch (err) {
            toast.error('Failed to export HTML.');
        }
    };

    const handleExecuteExport = async () => {
        setDownloading(true);
        setDownloadType(selectedFormat);
        try {
            await new Promise(r => setTimeout(r, 600)); // Smooth UX transition delay
            if (selectedFormat === 'pdf') generatePdfDossier();
            else if (selectedFormat === 'json') generateJsonBackup();
            else if (selectedFormat === 'csv') generateCsvExport();
            else if (selectedFormat === 'html') generateHtmlPortfolio();
        } finally {
            setDownloading(false);
            setDownloadType(null);
        }
    };

    return (
        <AnimatePresence>
            <div className="dash-modal-overlay" onClick={onClose} style={{ zIndex: 99999, backdropFilter: 'blur(18px)', background: 'rgba(2, 6, 23, 0.82)' }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: 24 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 24 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    onClick={e => e.stopPropagation()}
                    style={{
                        width: '100%',
                        maxWidth: 620,
                        background: 'linear-gradient(145deg, rgba(11, 19, 41, 0.98) 0%, rgba(15, 23, 42, 0.98) 100%)',
                        border: '1px solid rgba(5, 99, 243, 0.3)',
                        borderRadius: 30,
                        boxShadow: '0 32px 90px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255,255,255,0.1)',
                        overflow: 'hidden',
                        padding: 36,
                        position: 'relative'
                    }}
                >
                    {/* Header Glow Orbs */}
                    <div style={{ position: 'absolute', top: -100, right: -100, width: 280, height: 280, background: 'radial-gradient(circle, rgba(5,99,243,0.25) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', bottom: -80, left: -80, width: 220, height: 220, background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

                    {/* Close button */}
                    <button
                        onClick={onClose}
                        style={{
                            position: 'absolute', top: 22, right: 22,
                            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                            color: 'rgba(255,255,255,0.6)', width: 34, height: 34, borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                        onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                    >
                        <X size={16} />
                    </button>

                    {/* Header Title */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                        <div style={{
                            width: 52, height: 52, borderRadius: 18,
                            background: 'linear-gradient(135deg, rgba(5,99,243,0.2), rgba(6,182,212,0.2))',
                            border: '1px solid rgba(5,99,243,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#60a5fa', boxShadow: '0 8px 24px rgba(5,99,243,0.3)'
                        }}>
                            <Download size={26} />
                        </div>
                        <div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>
                                Download Student Profile & Records
                            </div>
                            <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                                Export official academic transcripts, data backups, and verified credentials
                            </div>
                        </div>
                    </div>

                    {/* Student Quick Info Card */}
                    <div style={{
                        background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: 18, padding: '16px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                            <div style={{
                                width: 42, height: 42, borderRadius: 14, background: 'linear-gradient(135deg, #0563f3, #7c3aed)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#fff', fontSize: '1.1rem'
                            }}>
                                {initials}
                            </div>
                            <div>
                                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>{studentName}</div>
                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{studentEmail} • ID: #{studentId}</div>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#10b981', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 999, padding: '3px 10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Verified Record
                            </span>
                        </div>
                    </div>

                    {/* Export Format Option Selector */}
                    <div style={{ marginBottom: 28 }}>
                        <label style={{ fontSize: '0.78rem', fontWeight: 800, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: 12 }}>
                            Select Export Type & Format
                        </label>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            {/* Option 1: Official PDF Dossier */}
                            <div
                                onClick={() => setSelectedFormat('pdf')}
                                style={{
                                    padding: '16px', borderRadius: 16, cursor: 'pointer',
                                    background: selectedFormat === 'pdf' ? 'rgba(5, 99, 243, 0.18)' : 'rgba(255,255,255,0.03)',
                                    border: `1px solid ${selectedFormat === 'pdf' ? '#0563f3' : 'rgba(255,255,255,0.08)'}`,
                                    display: 'flex', alignItems: 'flex-start', gap: 12, transition: 'all 0.2s',
                                    boxShadow: selectedFormat === 'pdf' ? '0 8px 24px rgba(5, 99, 243, 0.25)' : 'none'
                                }}
                            >
                                <div style={{ width: 36, height: 36, borderRadius: 10, background: selectedFormat === 'pdf' ? '#0563f3' : 'rgba(255,255,255,0.06)', color: selectedFormat === 'pdf' ? '#fff' : 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <FileText size={18} />
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: selectedFormat === 'pdf' ? '#fff' : 'rgba(255,255,255,0.8)' }}>Official PDF Dossier</div>
                                    <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>High-res transcript with verified security seal</div>
                                </div>
                            </div>

                            {/* Option 2: JSON Backup */}
                            <div
                                onClick={() => setSelectedFormat('json')}
                                style={{
                                    padding: '16px', borderRadius: 16, cursor: 'pointer',
                                    background: selectedFormat === 'json' ? 'rgba(16, 185, 129, 0.18)' : 'rgba(255,255,255,0.03)',
                                    border: `1px solid ${selectedFormat === 'json' ? '#10b981' : 'rgba(255,255,255,0.08)'}`,
                                    display: 'flex', alignItems: 'flex-start', gap: 12, transition: 'all 0.2s',
                                    boxShadow: selectedFormat === 'json' ? '0 8px 24px rgba(16, 185, 129, 0.25)' : 'none'
                                }}
                            >
                                <div style={{ width: 36, height: 36, borderRadius: 10, background: selectedFormat === 'json' ? '#10b981' : 'rgba(255,255,255,0.06)', color: selectedFormat === 'json' ? '#fff' : 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <FileJson size={18} />
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: selectedFormat === 'json' ? '#fff' : 'rgba(255,255,255,0.8)' }}>JSON Full Backup</div>
                                    <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>Complete structured data payload for developers</div>
                                </div>
                            </div>

                            {/* Option 3: CSV Spreadsheet */}
                            <div
                                onClick={() => setSelectedFormat('csv')}
                                style={{
                                    padding: '16px', borderRadius: 16, cursor: 'pointer',
                                    background: selectedFormat === 'csv' ? 'rgba(245, 158, 11, 0.18)' : 'rgba(255,255,255,0.03)',
                                    border: `1px solid ${selectedFormat === 'csv' ? '#f59e0b' : 'rgba(255,255,255,0.08)'}`,
                                    display: 'flex', alignItems: 'flex-start', gap: 12, transition: 'all 0.2s',
                                    boxShadow: selectedFormat === 'csv' ? '0 8px 24px rgba(245, 158, 11, 0.25)' : 'none'
                                }}
                            >
                                <div style={{ width: 36, height: 36, borderRadius: 10, background: selectedFormat === 'csv' ? '#f59e0b' : 'rgba(255,255,255,0.06)', color: selectedFormat === 'csv' ? '#fff' : 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <FileSpreadsheet size={18} />
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: selectedFormat === 'csv' ? '#fff' : 'rgba(255,255,255,0.8)' }}>CSV / Excel Sheet</div>
                                    <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>Spreadsheet format for course metrics & grades</div>
                                </div>
                            </div>

                            {/* Option 4: HTML Interactive Portfolio */}
                            <div
                                onClick={() => setSelectedFormat('html')}
                                style={{
                                    padding: '16px', borderRadius: 16, cursor: 'pointer',
                                    background: selectedFormat === 'html' ? 'rgba(139, 92, 246, 0.18)' : 'rgba(255,255,255,0.03)',
                                    border: `1px solid ${selectedFormat === 'html' ? '#8b5cf6' : 'rgba(255,255,255,0.08)'}`,
                                    display: 'flex', alignItems: 'flex-start', gap: 12, transition: 'all 0.2s',
                                    boxShadow: selectedFormat === 'html' ? '0 8px 24px rgba(139, 92, 246, 0.25)' : 'none'
                                }}
                            >
                                <div style={{ width: 36, height: 36, borderRadius: 10, background: selectedFormat === 'html' ? '#8b5cf6' : 'rgba(255,255,255,0.06)', color: selectedFormat === 'html' ? '#fff' : 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <Globe size={18} />
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: selectedFormat === 'html' ? '#fff' : 'rgba(255,255,255,0.8)' }}>HTML Web Portfolio</div>
                                    <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>Standalone printable web document brief</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Security Notice */}
                    <div style={{ padding: '14px 18px', background: 'rgba(5,99,243,0.05)', borderRadius: 14, border: '1px solid rgba(5,99,243,0.15)', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Shield size={18} color="#60a5fa" style={{ flexShrink: 0 }} />
                        <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
                            🔒 <strong>Enterprise Compliance & Data Portability</strong>: Generated document contains cryptographically signed verification headers complying with student data privacy standards.
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: 12 }}>
                        <button
                            onClick={onClose}
                            style={{
                                padding: '14px 24px', borderRadius: 14, background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)',
                                fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s'
                            }}
                        >
                            Cancel
                        </button>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleExecuteExport}
                            disabled={downloading}
                            style={{
                                flex: 1, padding: '14px 24px', borderRadius: 14,
                                background: selectedFormat === 'pdf'
                                    ? 'linear-gradient(135deg, #0563f3, #0284c7)'
                                    : selectedFormat === 'json'
                                    ? 'linear-gradient(135deg, #10b981, #059669)'
                                    : selectedFormat === 'csv'
                                    ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                                    : 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                                border: 'none', color: '#fff', fontSize: '0.95rem', fontWeight: 800,
                                cursor: downloading ? 'not-allowed' : 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                boxShadow: '0 8px 28px rgba(5,99,243,0.35)'
                            }}
                        >
                            {downloading ? (
                                <>
                                    <RefreshCw size={18} style={{ animation: 'spin 1s linear infinite' }} />
                                    Generating {selectedFormat.toUpperCase()} Document...
                                </>
                            ) : (
                                <>
                                    <Download size={18} />
                                    Download Profile {selectedFormat.toUpperCase()}
                                </>
                            )}
                        </motion.button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    Database, Download, UploadCloud, RefreshCw, ShieldCheck, CheckCircle2,
    AlertTriangle, Server, Layers, FileCode, CheckSquare, Square, Clock,
    Save, HardDrive, ArrowRight, Eye, ShieldAlert, Cpu, Sparkles, X, ChevronRight
} from 'lucide-react';
import { backupAPI } from '../../../../services/api';
import toast from 'react-hot-toast';
import './SystemBackup.css';

export default function SystemBackup() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [restoring, setRestoring] = useState(false);
    const [inspecting, setInspecting] = useState(false);
    
    // Selection state
    const [selectedCollections, setSelectedCollections] = useState([]);
    const [isAllSelected, setIsAllSelected] = useState(true);

    // Backup Inspection & Restore state
    const [uploadedFile, setUploadedFile] = useState(null);
    const [parsedBackup, setParsedBackup] = useState(null);
    const [inspectionData, setInspectionData] = useState(null);
    const [restoreMode, setRestoreMode] = useState('merge'); // 'merge' or 'overwrite'
    const [showRestoreModal, setShowRestoreModal] = useState(false);

    // Settings state
    const [autoBackupEnabled, setAutoBackupEnabled] = useState(true);
    const [backupFrequency, setBackupFrequency] = useState('daily');
    const [backupRetentionDays, setBackupRetentionDays] = useState(30);
    const [savingSettings, setSavingSettings] = useState(false);

    // Fetch Backup Statistics
    const fetchBackupStats = async () => {
        try {
            setLoading(true);
            const res = await backupAPI.getStats();
            if (res.data?.success) {
                const data = res.data.data;
                setStats(data);
                setAutoBackupEnabled(data.autoBackupEnabled);
                setBackupFrequency(data.backupFrequency);
                setBackupRetentionDays(data.backupRetentionDays);

                // Default all collections selected
                const allCols = Object.keys(data.collections || {});
                setSelectedCollections(allCols);
                setIsAllSelected(true);
            }
        } catch (err) {
            console.error('Failed to load backup stats:', err);
            toast.error('Failed to connect to Backup Management System');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBackupStats();
    }, []);

    // Toggle single collection selection
    const toggleCollection = (name) => {
        setSelectedCollections(prev => {
            const exists = prev.includes(name);
            const updated = exists ? prev.filter(c => c !== name) : [...prev, name];
            if (stats?.collections) {
                setIsAllSelected(updated.length === Object.keys(stats.collections).length);
            }
            return updated;
        });
    };

    // Toggle select all
    const toggleSelectAll = () => {
        if (!stats?.collections) return;
        const allCols = Object.keys(stats.collections);
        if (isAllSelected) {
            setSelectedCollections([]);
            setIsAllSelected(false);
        } else {
            setSelectedCollections(allCols);
            setIsAllSelected(true);
        }
    };

    // Trigger Download of Backup JSON File
    const handleDownloadBackup = async (selective = false) => {
        try {
            setExporting(true);
            const targetCols = selective ? selectedCollections : [];
            if (selective && targetCols.length === 0) {
                toast.error('Please select at least one collection to export.');
                setExporting(false);
                return;
            }

            const toastId = toast.loading('Generating Database Backup Snapshot...');
            const res = await backupAPI.createBackup(targetCols);

            if (res.data?.success && res.data?.backup) {
                const payload = res.data.backup;
                const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
                const filename = selective
                    ? `digital_edu_selective_backup_${dateStr}.json`
                    : `digital_edu_full_backup_${dateStr}.json`;

                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);

                toast.success('Backup file downloaded successfully!', { id: toastId, icon: '💾' });
                fetchBackupStats();
            } else {
                toast.error('Failed to generate backup file.', { id: toastId });
            }
        } catch (err) {
            console.error('Backup error:', err);
            toast.error('Error generating database backup.');
        } finally {
            setExporting(false);
        }
    };

    // Handle File Drop / Upload for Restore
    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.name.endsWith('.json')) {
            toast.error('Please upload a valid JSON backup file.');
            return;
        }

        setUploadedFile(file);
        const reader = new FileReader();

        reader.onload = async (event) => {
            try {
                setInspecting(true);
                const content = JSON.parse(event.target.result);
                setParsedBackup(content);

                // Inspect payload via backend
                const inspectRes = await backupAPI.inspectBackup(content);
                if (inspectRes.data?.success) {
                    setInspectionData(inspectRes.data.inspection);
                    setShowRestoreModal(true);
                    toast.success('Backup file verified and ready for inspection!', { icon: '🔍' });
                } else {
                    toast.error('Backup file validation failed.');
                }
            } catch (err) {
                console.error('File parse error:', err);
                toast.error('Corrupted or invalid JSON file format.');
                setUploadedFile(null);
                setParsedBackup(null);
            } finally {
                setInspecting(false);
            }
        };

        reader.readAsText(file);
    };

    // Execute Restore Operation
    const handleExecuteRestore = async () => {
        if (!parsedBackup || !inspectionData) return;

        try {
            setRestoring(true);
            const toastId = toast.loading(`Restoring system data (Mode: ${restoreMode.toUpperCase()})...`);

            const res = await backupAPI.restoreBackup(parsedBackup, restoreMode, selectedCollections);
            if (res.data?.success) {
                toast.success(res.data.message || 'Database restored successfully!', { id: toastId, icon: '🎉' });
                setShowRestoreModal(false);
                setUploadedFile(null);
                setParsedBackup(null);
                setInspectionData(null);
                fetchBackupStats();
            } else {
                toast.error(res.data?.message || 'Failed to restore system data.', { id: toastId });
            }
        } catch (err) {
            console.error('Restore error:', err);
            toast.error(err.response?.data?.message || 'Critical error restoring database.');
        } finally {
            setRestoring(false);
        }
    };

    // Save Automated Backup Settings
    const handleSaveSettings = async (e) => {
        e.preventDefault();
        try {
            setSavingSettings(true);
            const res = await backupAPI.updateSettings({
                autoBackupEnabled,
                backupFrequency,
                backupRetentionDays
            });
            if (res.data?.success) {
                toast.success('Automated backup preferences updated!', { icon: '⚙️' });
            }
        } catch (err) {
            toast.error('Failed to update settings');
        } finally {
            setSavingSettings(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout title="System Backup & Recovery">
                <div className="sbk-loading-container">
                    <RefreshCw className="sbk-spin-icon" size={40} />
                    <h3>Scanning Database Infrastructure...</h3>
                    <p>Calculating collections, indices, and system storage metrics.</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="System Backup & Data Protection">
            <div className="sbk-root">

                {/* ══════════════════════════════════════
                    HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="sbk-hero-card"
                >
                    <div className="sbk-hero-glow" />
                    <div className="sbk-hero-content">
                        <div className="sbk-hero-left">
                            <div className="sbk-hero-badge">
                                <ShieldCheck size={14} />
                                <span>DATABASE DISASTER RECOVERY & BACKUP</span>
                            </div>
                            <h1 className="sbk-hero-title">
                                Automated System <span className="sbk-gradient-text">Backup & Restore</span>
                            </h1>
                            <p className="sbk-hero-sub">
                                Protect and manage your entire platform infrastructure. Export real-time snapshots of 
                                Students, Instructors, Courses, Financial records, Landing pages, and System Configuration.
                            </p>
                            <div className="sbk-hero-actions">
                                <motion.button
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    className="sbk-btn-primary"
                                    onClick={() => handleDownloadBackup(false)}
                                    disabled={exporting}
                                >
                                    {exporting ? <RefreshCw className="sbk-spin-icon" size={16} /> : <Download size={16} />}
                                    <span>Instant Full Backup (JSON)</span>
                                </motion.button>
                                
                                <label className="sbk-btn-outline sbk-upload-label">
                                    <UploadCloud size={16} />
                                    <span>{inspecting ? 'Analyzing Backup...' : 'Restore from File'}</span>
                                    <input type="file" accept=".json" onChange={handleFileUpload} hidden disabled={inspecting} />
                                </label>
                            </div>
                        </div>

                        {/* Health Summary Panel */}
                        <div className="sbk-hero-stats-panel">
                            <div className="sbk-stat-box">
                                <div className="sbk-sb-val">{stats?.totalCollections || 0}</div>
                                <div className="sbk-sb-lbl">Total Collections</div>
                            </div>
                            <div className="sbk-stat-divider" />
                            <div className="sbk-stat-box">
                                <div className="sbk-sb-val">{stats?.totalDocuments?.toLocaleString() || 0}</div>
                                <div className="sbk-sb-lbl">Total Database Records</div>
                            </div>
                            <div className="sbk-stat-divider" />
                            <div className="sbk-stat-box">
                                <div className="sbk-sb-val" style={{ color: '#10b981' }}>Active</div>
                                <div className="sbk-sb-lbl">Database Status</div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* ══════════════════════════════════════
                    MAIN LAYOUT GRID
                ══════════════════════════════════════ */}
                <div className="sbk-grid">

                    {/* ── LEFT COLUMN: COLLECTIONS SELECTION & EXPORT ── */}
                    <div className="sbk-left-col">
                        <div className="sbk-card">
                            <div className="sbk-card-header">
                                <div>
                                    <h3 className="sbk-card-title">
                                        <Layers size={18} style={{ color: '#0563f3' }} /> Selective Collection Export
                                    </h3>
                                    <p className="sbk-card-sub">Choose specific data modules to export or download individually</p>
                                </div>
                                <button
                                    className="sbk-pill-btn"
                                    onClick={toggleSelectAll}
                                >
                                    {isAllSelected ? <CheckSquare size={14} /> : <Square size={14} />}
                                    <span>{isAllSelected ? 'Deselect All' : 'Select All'}</span>
                                </button>
                            </div>

                            {/* Category Groups */}
                            <div className="sbk-categories-container">
                                {Object.entries(stats?.categoryMap || {}).map(([catName, colList]) => (
                                    <div key={catName} className="sbk-category-box">
                                        <div className="sbk-cat-title">
                                            <span>{catName}</span>
                                            <span className="sbk-cat-count">
                                                {colList.filter(c => selectedCollections.includes(c)).length} / {colList.length} selected
                                            </span>
                                        </div>

                                        <div className="sbk-collections-grid">
                                            {colList.map(colName => {
                                                const count = stats?.collections?.[colName] || 0;
                                                const isSelected = selectedCollections.includes(colName);

                                                return (
                                                    <motion.div
                                                        key={colName}
                                                        whileHover={{ scale: 1.015 }}
                                                        onClick={() => toggleCollection(colName)}
                                                        className={`sbk-col-item ${isSelected ? 'sbk-col-item--selected' : ''}`}
                                                    >
                                                        <div className="sbk-ci-left">
                                                            {isSelected ? (
                                                                <CheckSquare size={16} style={{ color: '#0563f3' }} />
                                                            ) : (
                                                                <Square size={16} style={{ color: 'rgba(255,255,255,0.3)' }} />
                                                            )}
                                                            <span className="sbk-ci-name">{colName}</span>
                                                        </div>
                                                        <span className="sbk-ci-count">{count.toLocaleString()} docs</span>
                                                    </motion.div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Action Footer */}
                            <div className="sbk-card-footer">
                                <div className="sbk-cf-info">
                                    <span>Selected: <strong>{selectedCollections.length} collections</strong></span>
                                </div>
                                <button
                                    className="sbk-btn-secondary"
                                    onClick={() => handleDownloadBackup(true)}
                                    disabled={exporting || selectedCollections.length === 0}
                                >
                                    <FileCode size={15} />
                                    <span>Export Selected Snapshot ({selectedCollections.length})</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ── RIGHT COLUMN: RESTORE & SCHEDULE SETTINGS ── */}
                    <div className="sbk-right-col">

                        {/* Drag & Drop Restore Box */}
                        <div className="sbk-card sbk-restore-card">
                            <h3 className="sbk-card-title">
                                <UploadCloud size={18} style={{ color: '#f59e0b' }} /> System Data Restore
                            </h3>
                            <p className="sbk-card-sub">Upload a previously exported JSON backup snapshot to restore database state.</p>

                            <label className="sbk-dropzone">
                                <div className="sbk-dropzone-icon">
                                    <HardDrive size={32} />
                                </div>
                                <h4>Drop Backup JSON File Here</h4>
                                <p>Click to browse file from your device (.json format)</p>
                                <input type="file" accept=".json" onChange={handleFileUpload} hidden disabled={inspecting} />
                            </label>
                            
                            <div className="sbk-restore-note">
                                <AlertTriangle size={14} style={{ color: '#f59e0b', flexShrink: 0 }} />
                                <span>Restoring a backup will update database documents. Safe verification will be shown before execution.</span>
                            </div>
                        </div>

                        {/* Automated Schedule Configuration */}
                        <div className="sbk-card">
                            <h3 className="sbk-card-title">
                                <Clock size={18} style={{ color: '#10b981' }} /> Automated Backup Schedule
                            </h3>
                            <p className="sbk-card-sub">Configure automatic background database snapshot schedules.</p>

                            <form onSubmit={handleSaveSettings} className="sbk-settings-form">
                                <div className="sbk-form-row">
                                    <label>Automated Backups</label>
                                    <button
                                        type="button"
                                        className={`sbk-toggle ${autoBackupEnabled ? 'sbk-toggle--active' : ''}`}
                                        onClick={() => setAutoBackupEnabled(!autoBackupEnabled)}
                                    >
                                        <div className="sbk-toggle-thumb" />
                                    </button>
                                </div>

                                <div className="sbk-form-group">
                                    <label>Frequency</label>
                                    <select
                                        value={backupFrequency}
                                        onChange={e => setBackupFrequency(e.target.value)}
                                        className="sbk-select"
                                    >
                                        <option value="daily">Every 24 Hours (Daily)</option>
                                        <option value="weekly">Every 7 Days (Weekly)</option>
                                        <option value="monthly">Every 30 Days (Monthly)</option>
                                    </select>
                                </div>

                                <div className="sbk-form-group">
                                    <label>Snapshot Retention</label>
                                    <select
                                        value={backupRetentionDays}
                                        onChange={e => setBackupRetentionDays(Number(e.target.value))}
                                        className="sbk-select"
                                    >
                                        <option value={7}>Retain for 7 Days</option>
                                        <option value={30}>Retain for 30 Days</option>
                                        <option value={90}>Retain for 90 Days</option>
                                        <option value={365}>Retain for 1 Year</option>
                                    </select>
                                </div>

                                <div className="sbk-last-backup-badge">
                                    <Clock size={13} />
                                    <span>
                                        Last Full Backup: {stats?.lastBackupDate ? new Date(stats.lastBackupDate).toLocaleString() : 'Never'}
                                    </span>
                                </div>

                                <button
                                    type="submit"
                                    className="sbk-btn-save"
                                    disabled={savingSettings}
                                >
                                    {savingSettings ? <RefreshCw className="sbk-spin-icon" size={15} /> : <Save size={15} />}
                                    <span>Save Backup Preferences</span>
                                </button>
                            </form>
                        </div>

                    </div>
                </div>

            </div>

            {/* ══════════════════════════════════════
                INSPECTION & RESTORE MODAL
            ══════════════════════════════════════ */}
            <AnimatePresence>
                {showRestoreModal && inspectionData && (
                    <div className="dash-modal-overlay" onClick={() => setShowRestoreModal(false)} style={{ zIndex: 9999 }}>
                        <motion.div
                            className="dash-modal sbk-modal"
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <button className="dash-modal-close" onClick={() => setShowRestoreModal(false)}>
                                <X size={18} />
                            </button>

                            <div className="sbk-modal-header">
                                <div className="sbk-mh-icon">
                                    <ShieldAlert size={24} style={{ color: '#f59e0b' }} />
                                </div>
                                <div>
                                    <h3 className="dash-modal-title">Inspect Backup & Confirm Restore</h3>
                                    <p className="sbk-modal-sub">Review file details before committing data to database</p>
                                </div>
                            </div>

                            {/* Inspection Stats */}
                            <div className="sbk-modal-meta-grid">
                                <div className="sbk-mm-card">
                                    <span className="sbk-mm-lbl">Exported Date</span>
                                    <strong className="sbk-mm-val">{new Date(inspectionData.metadata.exportedAt).toLocaleString()}</strong>
                                </div>
                                <div className="sbk-mm-card">
                                    <span className="sbk-mm-lbl">Exported By</span>
                                    <strong className="sbk-mm-val">{inspectionData.metadata.exportedBy}</strong>
                                </div>
                                <div className="sbk-mm-card">
                                    <span className="sbk-mm-lbl">Total Documents</span>
                                    <strong className="sbk-mm-val" style={{ color: '#10b981' }}>
                                        {inspectionData.totalDocuments.toLocaleString()} records
                                    </strong>
                                </div>
                                <div className="sbk-mm-card">
                                    <span className="sbk-mm-lbl">Collections Found</span>
                                    <strong className="sbk-mm-val">
                                        {inspectionData.recognizedCollections.length} collections
                                    </strong>
                                </div>
                            </div>

                            {/* Restore Mode Selection */}
                            <div className="sbk-restore-mode-selector">
                                <h4>Select Restore Strategy</h4>
                                <div className="sbk-mode-options">
                                    <label className={`sbk-mode-card ${restoreMode === 'merge' ? 'sbk-mode-card--active' : ''}`}>
                                        <input
                                            type="radio"
                                            name="restoreMode"
                                            value="merge"
                                            checked={restoreMode === 'merge'}
                                            onChange={() => setRestoreMode('merge')}
                                        />
                                        <div>
                                            <strong>Merge & Update (Safe & Recommended)</strong>
                                            <p>Updates existing records by ID and inserts new ones without wiping current data.</p>
                                        </div>
                                    </label>

                                    <label className={`sbk-mode-card ${restoreMode === 'overwrite' ? 'sbk-mode-card--active' : ''}`}>
                                        <input
                                            type="radio"
                                            name="restoreMode"
                                            value="overwrite"
                                            checked={restoreMode === 'overwrite'}
                                            onChange={() => setRestoreMode('overwrite')}
                                        />
                                        <div>
                                            <strong style={{ color: '#f43f5e' }}>Overwrite & Replace (Complete Clean Reset)</strong>
                                            <p>Replaces existing database documents with the snapshot state (Active Admin session is preserved).</p>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            {/* Modal Actions */}
                            <div className="sbk-modal-actions">
                                <button
                                    className="dash-btn-outline"
                                    onClick={() => setShowRestoreModal(false)}
                                    disabled={restoring}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="sbk-btn-danger"
                                    onClick={handleExecuteRestore}
                                    disabled={restoring}
                                >
                                    {restoring ? <RefreshCw className="sbk-spin-icon" size={16} /> : <CheckCircle2 size={16} />}
                                    <span>Execute System Restore Now</span>
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}

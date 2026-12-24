import React from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Download, FileText, FileSpreadsheet, FileJson, Printer, Table2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ITEMS = [
    {
        key: 'pdf',
        label: 'Export as PDF',
        icon: <FileText size={15} />,
        color: '#ef4444',
        hoverBg: 'rgba(239,68,68,0.12)',
        prop: 'onExportPDF',
    },
    {
        key: 'csv',
        label: 'Export as CSV',
        icon: <FileSpreadsheet size={15} />,
        color: '#10b981',
        hoverBg: 'rgba(16,185,129,0.12)',
        prop: 'onExportCSV',
    },
    {
        key: 'excel',
        label: 'Export as Excel',
        icon: <Table2 size={15} />,
        color: '#22c55e',
        hoverBg: 'rgba(34,197,94,0.12)',
        prop: 'onExportExcel',
    },
    {
        key: 'json',
        label: 'Export as JSON',
        icon: <FileJson size={15} />,
        color: '#f59e0b',
        hoverBg: 'rgba(245,158,11,0.12)',
        prop: 'onExportJSON',
    },
    {
        key: 'print',
        label: 'Print Report',
        icon: <Printer size={15} />,
        color: '#818cf8',
        hoverBg: 'rgba(129,140,248,0.12)',
        prop: 'onExportPrint',
    },
];

export default function ExportMenu({
    onExportPDF,
    onExportCSV,
    onExportExcel,
    onExportJSON,
    onExportPrint,
    disabled = false,
    label = 'Export',
}) {
    const [open, setOpen] = React.useState(false);
    const [hovered, setHovered] = React.useState(null);

    const handlers = { onExportPDF, onExportCSV, onExportExcel, onExportJSON, onExportPrint };

    // Only show items that have a handler provided
    const visibleItems = ITEMS.filter(item => typeof handlers[item.prop] === 'function');

    return (
        <DropdownMenu.Root open={open} onOpenChange={setOpen}>
            <DropdownMenu.Trigger asChild>
                <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="dash-btn-outline"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        cursor: 'pointer',
                        position: 'relative',
                    }}
                >
                    <Download size={14} />
                    {label}
                    {/* subtle pulse dot when data is available */}
                    {!disabled && (
                        <span style={{
                            width: 6, height: 6, borderRadius: '50%',
                            background: '#10b981',
                            boxShadow: '0 0 6px #10b981',
                            display: 'inline-block',
                            marginLeft: 2,
                        }} />
                    )}
                </motion.button>
            </DropdownMenu.Trigger>

            <AnimatePresence>
                {open && (
                    <DropdownMenu.Portal forceMount>
                        <DropdownMenu.Content asChild align="end" sideOffset={10}>
                            <motion.div
                                initial={{ opacity: 0, y: -8, scale: 0.94 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -8, scale: 0.94 }}
                                transition={{ duration: 0.16, ease: 'easeOut' }}
                                style={{
                                    background: 'rgba(6, 12, 40, 0.97)',
                                    backdropFilter: 'blur(24px)',
                                    WebkitBackdropFilter: 'blur(24px)',
                                    border: '1px solid rgba(255,255,255,0.09)',
                                    borderRadius: 14,
                                    padding: '8px',
                                    minWidth: 200,
                                    boxShadow: '0 16px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)',
                                    zIndex: 9999,
                                }}
                            >
                                {/* Header label */}
                                <div style={{
                                    padding: '6px 12px 10px',
                                    fontSize: '0.68rem',
                                    fontWeight: 800,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.8px',
                                    color: 'rgba(255,255,255,0.3)',
                                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                                    marginBottom: 6,
                                }}>
                                    Download Format
                                </div>

                                {visibleItems.map((item, idx) => (
                                    <React.Fragment key={item.key}>
                                        <DropdownMenu.Item
                                            onSelect={handlers[item.prop]}
                                            onMouseEnter={() => setHovered(item.key)}
                                            onMouseLeave={() => setHovered(null)}
                                            style={{
                                                outline: 'none',
                                                padding: '10px 12px',
                                                borderRadius: 9,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 11,
                                                cursor: 'pointer',
                                                color: hovered === item.key ? item.color : 'rgba(255,255,255,0.85)',
                                                fontSize: '0.84rem',
                                                fontWeight: 600,
                                                background: hovered === item.key ? item.hoverBg : 'transparent',
                                                transition: 'all 0.15s ease',
                                                userSelect: 'none',
                                            }}
                                        >
                                            <span style={{
                                                width: 30, height: 30,
                                                borderRadius: 8,
                                                background: hovered === item.key ? item.hoverBg : 'rgba(255,255,255,0.05)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: item.color,
                                                flexShrink: 0,
                                                transition: 'background 0.15s',
                                            }}>
                                                {item.icon}
                                            </span>
                                            {item.label}
                                        </DropdownMenu.Item>
                                        {/* Divider before Print */}
                                        {item.key === 'json' && visibleItems.find(i => i.key === 'print') && (
                                            <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '4px 0' }} />
                                        )}
                                    </React.Fragment>
                                ))}
                            </motion.div>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                )}
            </AnimatePresence>
        </DropdownMenu.Root>
    );
}

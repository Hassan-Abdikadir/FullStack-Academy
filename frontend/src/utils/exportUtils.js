import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';

// ─── Shared helper: resolve a cell value from a row using a key or function ───
const resolveCell = (row, key) => {
    if (typeof key === 'function') return key(row);
    if (typeof key === 'string' && key.includes('.'))
        return key.split('.').reduce((acc, part) => acc && acc[part], row);
    return row[key];
};

/**
 * Format CSV value safely
 */
const escapeCSV = (value) => {
    if (value === null || value === undefined) return '';
    const stringValue = String(value);
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
};

// ─── Premium Color Palette ──────────────────────────────────
const COLORS = {
    primary:    [5, 99, 243],      // #0563f3  blue
    purple:     [139, 92, 246],    // #8b5cf6
    green:      [16, 185, 129],    // #10b981
    amber:      [245, 158, 11],    // #f59e0b
    rose:       [244, 63, 94],     // #f43f5e
    cyan:       [6, 182, 212],     // #06b6d4
    ink:        [2, 6, 23],        // #020617  darkest bg
    navy:       [8, 14, 44],       // #080e2c
    dark:       [15, 23, 42],      // #0f172a
    mid:        [30, 41, 59],      // #1e293b
    light:      [100, 116, 139],   // #64748b
    muted:      [148, 163, 184],   // #94a3b8
    white:      [255, 255, 255],
    offwhite:   [241, 245, 249],   // #f1f5f9
    paper:      [248, 250, 252],   // #f8fafc
};

// ─── Draw rounded rectangle helper ─────────────────────────
const roundRect = (doc, x, y, w, h, r, style) => {
    doc.roundedRect(x, y, w, h, r, r, style);
};

// ─── Draw horizontal gradient bar ──────────────────────────
const gradBar = (doc, x, y, w, h, pct, colorFrom, colorTo) => {
    // Background track
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(x, y, w, h, h / 2, h / 2, 'F');
    // Filled portion
    const fill = Math.max(w * (Math.min(pct, 100) / 100), 4);
    doc.setFillColor(...colorFrom);
    doc.roundedRect(x, y, fill, h, h / 2, h / 2, 'F');
};

// ─── Draw stat badge ────────────────────────────────────────
const statBadge = (doc, x, y, w, label, value, color, icon) => {
    // Card bg
    doc.setFillColor(15, 23, 42);
    roundRect(doc, x, y, w, 52, 10, 'F');
    // Left accent
    doc.setFillColor(...color);
    roundRect(doc, x, y, 4, 52, 2, 'F');
    // Color glow bg
    doc.setFillColor(color[0], color[1], color[2]);
    if (doc.setGState && doc.GState) {
        doc.setGState(new doc.GState({ opacity: 0.08 }));
    }
    roundRect(doc, x + 4, y, w - 4, 52, 8, 'F');
    if (doc.setGState && doc.GState) {
        doc.setGState(new doc.GState({ opacity: 1 }));
    }
    // Icon circle
    doc.setFillColor(color[0], color[1], color[2]);
    doc.circle(x + 24, y + 26, 14, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(icon, x + 24, y + 30, { align: 'center' });
    // Value
    doc.setFontSize(17);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.white);
    doc.text(String(value), x + 46, y + 22);
    // Label
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.muted);
    doc.text(label.toUpperCase(), x + 46, y + 35);
};

// ─── Draw section header ────────────────────────────────────
const sectionHeader = (doc, x, y, w, title, subtitle, accentColor) => {
    // Full-width tinted bg
    doc.setFillColor(15, 23, 42);
    roundRect(doc, x, y, w, 34, 8, 'F');
    // Left accent stripe
    doc.setFillColor(...accentColor);
    roundRect(doc, x, y, 5, 34, 3, 'F');
    // Title
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.white);
    doc.text(title, x + 14, y + 13);
    // Subtitle
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.light);
    doc.text(subtitle, x + 14, y + 26);
    return y + 44; // return new Y after the header
};

// ─── Draw divider line ──────────────────────────────────────
const divider = (doc, x, y, w, color = COLORS.mid) => {
    doc.setDrawColor(...color);
    doc.setLineWidth(0.4);
    doc.line(x, y, x + w, y);
};

// ─── Draw mini bar chart ────────────────────────────────────
const miniBarChart = (doc, x, y, w, h, data, maxVal, barColor) => {
    const barW = (w - (data.length - 1) * 3) / data.length;
    data.forEach((d, i) => {
        const barH = maxVal > 0 ? (d.value / maxVal) * h : 0;
        const bx = x + i * (barW + 3);
        const by = y + h - barH;
        // empty track
        doc.setFillColor(30, 41, 59);
        doc.roundedRect(bx, y, barW, h, 2, 2, 'F');
        // filled
        if (barH > 0) {
            doc.setFillColor(...barColor);
            doc.roundedRect(bx, by, barW, barH, 2, 2, 'F');
        }
        // label
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...COLORS.light);
        doc.text(d.label.substring(0, 3), bx + barW / 2, y + h + 9, { align: 'center' });
    });
};

// ─── Draw skill ring ────────────────────────────────────────
const skillRing = (doc, cx, cy, r, pct, color, label, value) => {
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (2 * Math.PI * Math.min(pct, 100)) / 100;
    // Track
    doc.setDrawColor(30, 41, 59);
    doc.setLineWidth(5);
    doc.circle(cx, cy, r, 'S');
    // Arc (jsPDF doesn't have native arc so we approximate with lines)
    const steps = Math.max(1, Math.floor(60 * (pct / 100)));
    doc.setDrawColor(...color);
    doc.setLineWidth(5);
    for (let i = 0; i < steps; i++) {
        const a1 = startAngle + (i / 60) * 2 * Math.PI;
        const a2 = startAngle + ((i + 1) / 60) * 2 * Math.PI;
        const x1 = cx + r * Math.cos(a1);
        const y1 = cy + r * Math.sin(a1);
        const x2 = cx + r * Math.cos(a2);
        const y2 = cy + r * Math.sin(a2);
        doc.line(x1, y1, x2, y2);
    }
    // Center value
    doc.setTextColor(...COLORS.white);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(value, cx, cy + 3.5, { align: 'center' });
    // Label below
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.muted);
    doc.text(label, cx, cy + r + 10, { align: 'center' });
};

/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║   ULTRA-PREMIUM MULTI-SECTION PDF REPORT                    ║
 * ╚══════════════════════════════════════════════════════════════╝
 */
export const exportToPDF = (data, columns, filename, reportTitle = 'Data Report', extraPayload = null) => {
    try {
        if (!data || !data.length) {
            toast.error('No data available to export.');
            return false;
        }

        const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
        const PW = doc.internal.pageSize.width;   // 595
        const PH = doc.internal.pageSize.height;  // 841
        const ML = 32; // margin left
        const MR = 32; // margin right
        const CW = PW - ML - MR; // content width
        const now = new Date();

        /* ════════════════════════════════════
           PAGE 1 — COVER / HERO
        ════════════════════════════════════ */

        // Deep navy full background
        doc.setFillColor(...COLORS.ink);
        doc.rect(0, 0, PW, PH, 'F');

        // Hero gradient band (top 170pt)
        doc.setFillColor(...COLORS.navy);
        doc.rect(0, 0, PW, 170, 'F');

        // Decorative background glow circles (top-right, subtle opacity)
        if (doc.setGState && doc.GState) {
            doc.setGState(new doc.GState({ opacity: 0.12 }));
        }
        doc.setFillColor(5, 99, 243);
        doc.circle(PW + 30, -20, 140, 'F');
        doc.setFillColor(139, 92, 246);
        doc.circle(PW - 10, 50, 70, 'F');
        if (doc.setGState && doc.GState) {
            doc.setGState(new doc.GState({ opacity: 1 }));
        }

        // Grid dots overlay (faint, contained within hero)
        if (doc.setGState && doc.GState) {
            doc.setGState(new doc.GState({ opacity: 0.05 }));
        }
        doc.setFillColor(255, 255, 255);
        for (let gx = ML; gx < PW - MR; gx += 22) {
            for (let gy = 10; gy < 160; gy += 22) {
                doc.circle(gx, gy, 0.6, 'F');
            }
        }
        if (doc.setGState && doc.GState) {
            doc.setGState(new doc.GState({ opacity: 1 }));
        }

        // Logo circles
        doc.setFillColor(...COLORS.primary);
        doc.circle(ML + 18, 42, 14, 'F');
        doc.setFillColor(...COLORS.purple);
        doc.circle(ML + 32, 42, 14, 'F');

        // Brand name
        doc.setTextColor(...COLORS.white);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('FullStack Academy', ML + 52, 47);

        // "PREMIUM REPORT" pill
        doc.setFillColor(...COLORS.primary);
        roundRect(doc, PW - MR - 100, 30, 100, 22, 8, 'F');
        doc.setTextColor(...COLORS.white);
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'bold');
        doc.text('PREMIUM REPORT', PW - MR - 50, 44, { align: 'center' });

        // Main report title (large, crisp)
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...COLORS.white);
        doc.text(reportTitle.toUpperCase(), ML, 96);

        // Subtitle line
        doc.setFillColor(...COLORS.primary);
        doc.rect(ML, 106, 60, 3, 'F');
        doc.setFillColor(...COLORS.purple);
        doc.rect(ML + 64, 106, 30, 3, 'F');
        doc.setFillColor(...COLORS.green);
        doc.rect(ML + 98, 106, 16, 3, 'F');

        // Meta info
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...COLORS.offwhite);
        doc.text(`Generated: ${now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}   •   ${now.toLocaleTimeString()}`, ML, 126);
        doc.text(`Total Records: ${data.length}    •    Report ID: RPT-${Math.random().toString(36).slice(2,8).toUpperCase()}`, ML, 140);

        // Horizontal rule
        divider(doc, 0, 170, PW, COLORS.mid);

        /* ─── KEY METRICS: 2 rows x 3 badges ─── */
        let cy = 195;
        doc.setTextColor(...COLORS.offwhite);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('KEY METRICS', ML, cy);
        doc.setFillColor(...COLORS.primary);
        doc.rect(ML + 76, cy - 5, 24, 1.5, 'F');
        cy += 14;

        const badgeW = (CW - 16) / 3;
        const badgeConfigs = [
            { label: 'Total Records', value: data.length, color: COLORS.primary, icon: '#' },
            { label: 'Data Columns', value: columns.length, color: COLORS.purple, icon: '=' },
            {
                label: 'Report Date',
                value: now.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
                color: COLORS.green,
                icon: 'i'
            },
        ];

        if (extraPayload?.stats) {
            const s = extraPayload.stats;
            badgeConfigs[0] = { label: 'Courses Enrolled', value: s.enrolled ?? data.length, color: COLORS.primary, icon: '#' };
            badgeConfigs[1] = { label: 'Avg Quiz Score', value: `${s.avgScore ?? 0}%`, color: COLORS.purple, icon: '%' };
            badgeConfigs[2] = { label: 'Completed', value: s.completed ?? 0, color: COLORS.green, icon: 'OK' };
        }

        badgeConfigs.forEach((b, i) => {
            statBadge(doc, ML + i * (badgeW + 8), cy, badgeW, b.label, b.value, b.color, b.icon);
        });
        cy += 64;

        // Second row of badges (if extraPayload)
        if (extraPayload?.stats2) {
            const s2 = extraPayload.stats2;
            const row2 = [
                { label: 'Highest Score', value: `${s2.highest ?? 0}%`, color: COLORS.amber, icon: '^' },
                { label: 'Total XP Earned', value: s2.totalXP ?? 0, color: COLORS.cyan, icon: 'XP' },
                { label: 'Learning Streak', value: `${s2.streak ?? 0} days`, color: COLORS.rose, icon: '+' },
            ];
            row2.forEach((b, i) => {
                statBadge(doc, ML + i * (badgeW + 8), cy, badgeW, b.label, b.value, b.color, b.icon);
            });
            cy += 64;
        }

        /* ─── MINI BAR CHART (weekly activity if available) ─── */
        if (extraPayload?.weeklyActivity && extraPayload.weeklyActivity.length) {
            cy += 10;
            doc.setTextColor(...COLORS.muted);
            doc.setFontSize(8);
            doc.setFont('helvetica', 'bold');
            doc.text('WEEKLY LEARNING ACTIVITY', ML, cy);
            cy += 10;

            const wa = extraPayload.weeklyActivity;
            const maxWA = Math.max(...wa.map(d => d.count), 1);
            const chartData = wa.map(d => ({ label: d.day || d.date || '', value: d.count }));
            miniBarChart(doc, ML, cy, CW, 60, chartData, maxWA, COLORS.primary);
            cy += 80;
        }

        /* ─── SKILL RINGS (radar / KPI rings) ─── */
        if (extraPayload?.skillRings && extraPayload.skillRings.length) {
            cy += 6;
            doc.setTextColor(...COLORS.muted);
            doc.setFontSize(8);
            doc.setFont('helvetica', 'bold');
            doc.text('SKILL PERFORMANCE OVERVIEW', ML, cy);
            cy += 16;

            const ringColors = [COLORS.primary, COLORS.purple, COLORS.green, COLORS.amber, COLORS.rose, COLORS.cyan];
            const ringSpacing = CW / Math.min(extraPayload.skillRings.length, 6);
            extraPayload.skillRings.slice(0, 6).forEach((ring, i) => {
                const rx = ML + ringSpacing * i + ringSpacing / 2;
                skillRing(doc, rx, cy + 28, 22, ring.pct, ringColors[i % ringColors.length], ring.label, ring.value);
            });
            cy += 72;
        }

        /* ─── COURSE PROGRESS LIST ─── */
        if (extraPayload?.courseProgress && extraPayload.courseProgress.length) {
            cy += 10;
            sectionHeader(doc, ML, cy, CW, 'COURSE PROGRESS', 'Completion status for all enrolled courses', COLORS.amber);
            cy += 44;

            extraPayload.courseProgress.slice(0, 6).forEach((c, i) => {
                if (cy > PH - 100) {
                    doc.addPage();
                    doc.setFillColor(...COLORS.ink);
                    doc.rect(0, 0, PW, PH, 'F');
                    cy = 40;
                }
                const pct = Math.min(c.progress || 0, 100);
                const color = pct >= 100 ? COLORS.green : pct >= 50 ? COLORS.primary : COLORS.amber;

                // Row bg
                doc.setFillColor(i % 2 === 0 ? 15 : 8, i % 2 === 0 ? 23 : 14, i % 2 === 0 ? 42 : 44);
                roundRect(doc, ML, cy, CW, 38, 6, 'F');

                // Course name
                doc.setTextColor(...COLORS.white);
                doc.setFontSize(9);
                doc.setFont('helvetica', 'bold');
                const title = (c.title || 'Untitled Course').substring(0, 34);
                doc.text(title, ML + 12, cy + 14);

                // Level / dept pill
                const pill = (c.department || c.level || '').substring(0, 12);
                if (pill) {
                    doc.setFillColor(...COLORS.primary);
                    roundRect(doc, ML + 12, cy + 20, pill.length * 4.5 + 6, 11, 4, 'F');
                    doc.setTextColor(...COLORS.white);
                    doc.setFontSize(6);
                    doc.text(pill.toUpperCase(), ML + 12 + (pill.length * 4.5 + 6) / 2, cy + 27.5, { align: 'center' });
                }

                // Progress bar
                const barX = ML + CW * 0.5;
                const barW2 = CW * 0.35;
                gradBar(doc, barX, cy + 13, barW2, 7, pct, color, COLORS.green);

                // Pct label
                doc.setTextColor(...color);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text(`${pct}%`, ML + CW - 4, cy + 20, { align: 'right' });

                cy += 44;
            });
        }

        /* ─── ACHIEVEMENTS ─── */
        if (extraPayload?.achievements && extraPayload.achievements.length) {
            if (cy > PH - 120) {
                doc.addPage();
                doc.setFillColor(...COLORS.ink);
                doc.rect(0, 0, PW, PH, 'F');
                cy = 40;
            }
            cy += 8;
            sectionHeader(doc, ML, cy, CW, 'RECENT ACHIEVEMENTS', 'Badges and milestones earned', COLORS.rose);
            cy += 44;

            const achW = (CW - 16) / 3;
            extraPayload.achievements.slice(0, 6).forEach((ach, i) => {
                if (i > 0 && i % 3 === 0) cy += 70;
                const ax = ML + (i % 3) * (achW + 8);
                // Card
                doc.setFillColor(15, 23, 42);
                roundRect(doc, ax, cy, achW, 58, 8, 'F');
                doc.setFillColor(...COLORS.rose);
                roundRect(doc, ax, cy, achW, 4, 2, 'F');
                // Icon
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...COLORS.white);
                doc.text('*', ax + achW / 2, cy + 26, { align: 'center' });
                // Title
                doc.setFontSize(7.5);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...COLORS.white);
                doc.text((ach.title || 'Achievement').substring(0, 18), ax + achW / 2, cy + 39, { align: 'center' });
                // XP
                doc.setFontSize(7);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(...COLORS.rose);
                doc.text(`+${ach.xpReward || 0} XP`, ax + achW / 2, cy + 50, { align: 'center' });
            });
            cy += 72;
        }

        /* ─── CERTIFICATES ─── */
        if (extraPayload?.certificates && extraPayload.certificates.length) {
            if (cy > PH - 120) {
                doc.addPage();
                doc.setFillColor(...COLORS.ink);
                doc.rect(0, 0, PW, PH, 'F');
                cy = 40;
            }
            cy += 8;
            sectionHeader(doc, ML, cy, CW, 'EARNED CERTIFICATES', 'Verified credentials issued upon course completion', COLORS.amber);
            cy += 44;

            extraPayload.certificates.slice(0, 5).forEach((cert, i) => {
                if (cy > PH - 80) {
                    doc.addPage();
                    doc.setFillColor(...COLORS.ink);
                    doc.rect(0, 0, PW, PH, 'F');
                    cy = 40;
                }
                doc.setFillColor(i % 2 === 0 ? 15 : 8, i % 2 === 0 ? 23 : 14, i % 2 === 0 ? 42 : 44);
                roundRect(doc, ML, cy, CW, 40, 6, 'F');
                // Gold badge
                doc.setFillColor(...COLORS.amber);
                roundRect(doc, ML + 8, cy + 9, 22, 22, 5, 'F');
                doc.setTextColor(...COLORS.white);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text('C', ML + 14, cy + 24);
                // Title
                doc.setFontSize(9.5);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...COLORS.white);
                doc.text((cert.courseId?.title || cert.title || 'Certificate').substring(0, 40), ML + 38, cy + 17);
                // Date
                doc.setFontSize(7.5);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(...COLORS.muted);
                const cDate = cert.issuedAt ? new Date(cert.issuedAt).toLocaleDateString() : 'N/A';
                doc.text(`Issued: ${cDate}`, ML + 38, cy + 30);
                // VERIFIED pill
                doc.setFillColor(16, 185, 129);
                roundRect(doc, ML + CW - 70, cy + 12, 58, 16, 6, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(7);
                doc.setFont('helvetica', 'bold');
                doc.text('VERIFIED', ML + CW - 70 + 29, cy + 22, { align: 'center' });
                cy += 48;
            });
        }

        /* ════════════════════════════════════
           MAIN DATA TABLE (new page if needed)
        ════════════════════════════════════ */
        if (cy > PH - 200) {
            doc.addPage();
            doc.setFillColor(...COLORS.ink);
            doc.rect(0, 0, PW, PH, 'F');
            cy = 40;
        } else {
            cy += 12;
        }

        sectionHeader(doc, ML, cy, CW, 'DETAILED DATA TABLE', `${data.length} records · ${columns.length} fields`, COLORS.primary);
        cy += 44;

        const tableColumnNames = columns.map(col => col.header);
        const tableRows = data.map(row =>
            columns.map(col => String(resolveCell(row, col.key) ?? '—'))
        );
        const tableStartPage = doc.internal.getNumberOfPages();

        autoTable(doc, {
            startY: cy,
            head: [tableColumnNames],
            body: tableRows,
            theme: 'plain',
            headStyles: {
                fillColor: COLORS.primary,
                textColor: COLORS.white,
                fontStyle: 'bold',
                halign: 'left',
                fontSize: 8.5,
                cellPadding: { top: 9, bottom: 9, left: 12, right: 8 },
            },
            bodyStyles: {
                textColor: COLORS.offwhite,
                fontSize: 8,
                cellPadding: { top: 8, bottom: 8, left: 12, right: 8 },
                fillColor: COLORS.dark,
                lineColor: [20, 30, 55],
                lineWidth: 0.4,
            },
            alternateRowStyles: {
                fillColor: [8, 14, 44],
                textColor: COLORS.offwhite,
            },
            columnStyles: { 0: { cellWidth: 'auto', fontStyle: 'bold', textColor: COLORS.white } },
            margin: { left: ML, right: MR },
            tableLineColor: [20, 30, 55],
            tableLineWidth: 0.4,
            willDrawPage: (hookData) => {
                // Draw dark bg only on new pages autoTable creates beyond the table's start page
                if (hookData.pageNumber > tableStartPage) {
                    doc.setFillColor(...COLORS.ink);
                    doc.rect(0, 0, PW, PH, 'F');
                }
            },
            didDrawPage: (hookData) => {
                /* ── Per-page footer ── */
                // Separator
                doc.setDrawColor(...COLORS.primary);
                doc.setLineWidth(1.5);
                doc.line(ML, PH - 36, PW - MR, PH - 36);

                // Left: brand
                doc.setFontSize(7.5);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...COLORS.primary);
                doc.text('FullStack Academy', ML, PH - 22);

                // Center: report name
                doc.setTextColor(...COLORS.light);
                doc.setFont('helvetica', 'normal');
                doc.text(reportTitle, PW / 2, PH - 22, { align: 'center' });

                // Right: page number
                doc.setTextColor(...COLORS.muted);
                doc.text(`Page ${hookData.pageNumber}`, PW - MR, PH - 22, { align: 'right' });
            }
        });

        /* ════════════════════════════════════
           LAST PAGE — FOOTER / WATERMARK
        ════════════════════════════════════ */
        const totalPages = doc.internal.getNumberOfPages();
        doc.setPage(totalPages);

        const finalY = Math.min(doc.lastAutoTable?.finalY + 30 || PH - 120, PH - 120);

        // Confidentiality notice box
        doc.setFillColor(15, 23, 42);
        roundRect(doc, ML, finalY, CW, 50, 8, 'F');
        doc.setFillColor(...COLORS.rose);
        roundRect(doc, ML, finalY, 4, 50, 2, 'F');
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...COLORS.rose);
        doc.text('CONFIDENTIAL', ML + 14, finalY + 17);
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...COLORS.muted);
        doc.text(
            'This document contains personal learning data. Generated exclusively for the account holder. Do not share.',
            ML + 14, finalY + 33,
            { maxWidth: CW - 20 }
        );

        doc.save(`${filename.replace(/[^a-zA-Z0-9_\-]/g, '_')}_${now.toISOString().split('T')[0]}.pdf`);
        toast.success('🚀 Premium PDF report generated!');
        return true;
    } catch (error) {
        console.error('PDF Export failed:', error);
        toast.error('Failed to generate PDF.');
        return false;
    }
};

/**
 * Parses a simple CSV string and exports it as a Premium PDF.
 */
export const exportCSVStringAsPDF = (csvString, filename, reportTitle) => {
    try {
        if (!csvString) return false;
        const lines = csvString.trim().split('\n');
        if (lines.length < 2) { toast.error('Not enough data to export PDF'); return false; }
        const parseLine = (line) => line.split(',').map(s => s.trim().replace(/^"|"$/g, ''));
        const headers = parseLine(lines[0]);
        const columns = headers.map(header => ({ header, key: header }));
        const data = [];
        for (let i = 1; i < lines.length; i++) {
            const values = parseLine(lines[i]);
            const row = {};
            headers.forEach((header, index) => { row[header] = values[index] || ''; });
            data.push(row);
        }
        return exportToPDF(data, columns, filename, reportTitle);
    } catch (error) {
        console.error('CSV to PDF Export failed:', error);
        toast.error('Failed to parse and generate PDF.');
        return false;
    }
};

// ─────────────────────────────────────────────────────────────
//  CSV EXPORT (With UTF-8 BOM for seamless Excel opening)
// ─────────────────────────────────────────────────────────────
export const exportToCSV = (data, columns, filename) => {
    try {
        if (!data || !data.length) { toast.error('No data available to export.'); return false; }
        const headers = columns.map(col => escapeCSV(col.header)).join(',');
        const rows = data.map(row => columns.map(col => escapeCSV(resolveCell(row, col.key))).join(','));
        
        // Add UTF-8 BOM (\uFEFF) so Excel & OS apps render special characters and formatting cleanly
        const csvContent = '\uFEFF' + [headers, ...rows].join('\r\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${filename.replace(/[^a-zA-Z0-9_\-]/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast.success('📁 CSV report exported successfully!');
        return true;
    } catch (error) {
        console.error('CSV Export failed:', error);
        toast.error('Failed to generate CSV.');
        return false;
    }
};

// ─────────────────────────────────────────────────────────────
//  EXCEL (.xlsx) EXPORT (Executive layout with auto column widths)
// ─────────────────────────────────────────────────────────────
export const exportToExcel = (data, columns, filename, sheetName = 'Report') => {
    try {
        if (!data || !data.length) { toast.error('No data available to export.'); return false; }
        const dateStr = new Date().toISOString().split('T')[0];
        const displayDate = new Date().toLocaleString();
        const safeFile = filename.replace(/[^a-zA-Z0-9_\-]/g, '_');

        // 1. Extract Header & Data Rows
        const headers = columns.map(c => c.header);
        const dataRows = data.map(row =>
            columns.map(col => {
                const val = resolveCell(row, col.key);
                if (val === null || val === undefined || val === '') return '—';
                if (typeof val === 'number') return val;
                if (!isNaN(Number(val)) && typeof val !== 'boolean' && String(val).trim() !== '') return Number(val);
                return String(val);
            })
        );

        // 2. Executive Title Block & Metadata
        const titleRow = [`FULLSTACK ACADEMY - ${filename.replace(/_/g, ' ').toUpperCase()}`];
        const metaRow = [`Generated: ${displayDate}   |   Total Records: ${data.length}   |   Fields: ${columns.length}`];
        const emptyRow = [];

        const aoaData = [
            titleRow,
            metaRow,
            emptyRow,
            headers,
            ...dataRows
        ];

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(aoaData);

        // 3. Dynamic Auto Column Width Calculation
        const colWidths = headers.map((h, colIndex) => {
            let maxLen = String(h).length;
            dataRows.forEach(r => {
                const cellVal = String(r[colIndex] ?? '');
                if (cellVal.length > maxLen) maxLen = cellVal.length;
            });
            return { wch: Math.min(Math.max(maxLen + 4, 14), 55) };
        });
        ws['!cols'] = colWidths;

        // 4. Freeze header row (Row 4) so table headers stay sticky when scrolling
        ws['!views'] = [{ state: 'frozen', ySplit: 4 }];

        // 5. Append sheet and export workbook
        XLSX.utils.book_append_sheet(wb, ws, sheetName.substring(0, 31));
        XLSX.writeFile(wb, `${safeFile}_${dateStr}.xlsx`);
        toast.success('📊 Excel report exported successfully!');
        return true;
    } catch (error) {
        console.error('Excel Export failed:', error);
        toast.error('Failed to generate Excel file.');
        return false;
    }
};

// ─────────────────────────────────────────────────────────────
//  JSON EXPORT
// ─────────────────────────────────────────────────────────────
export const exportToJSON = (data, columns, filename) => {
    try {
        if (!data || !data.length) { toast.error('No data available to export.'); return false; }
        const dateStr = new Date().toISOString().split('T')[0];
        const safeFile = filename.replace(/[^a-zA-Z0-9_\-]/g, '_');
        const exportData = {
            meta: {
                platform: 'FullStack Academy Digital Education System',
                report: filename,
                generatedAt: new Date().toISOString(),
                totalRecords: data.length,
                totalFields: columns.length
            },
            data: data.map(row => {
                const obj = {};
                columns.forEach(col => {
                    const val = resolveCell(row, col.key);
                    obj[col.header] = val ?? null;
                });
                return obj;
            }),
        };
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${safeFile}_${dateStr}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast.success('💾 JSON exported successfully!');
        return true;
    } catch (error) {
        console.error('JSON Export failed:', error);
        toast.error('Failed to generate JSON.');
        return false;
    }
};

// ─────────────────────────────────────────────────────────────
//  PRINT REPORT — branded browser print with full-premium layout
// ─────────────────────────────────────────────────────────────
export const exportToPrint = (data, columns, reportTitle = 'Data Report') => {
    try {
        if (!data || !data.length) { toast.error('No data available to print.'); return false; }
        const dateStr = new Date().toLocaleString();
        const thead = columns.map(c => `<th>${c.header}</th>`).join('');
        const tbody = data.map((row, ri) => {
            const cells = columns.map(col => {
                const val = resolveCell(row, col.key);
                return `<td>${val ?? '—'}</td>`;
            }).join('');
            return `<tr class="${ri % 2 === 0 ? 'even' : 'odd'}">${cells}</tr>`;
        }).join('');

        const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${reportTitle}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', 'Segoe UI', sans-serif; background: #020617; color: #f1f5f9; }

    .header {
      background: linear-gradient(135deg, #050d28 0%, #0563f3 60%, #7c3aed 100%);
      padding: 36px 48px;
      display: flex; justify-content: space-between; align-items: center;
      position: relative; overflow: hidden;
    }
    .header::before {
      content: ''; position: absolute; top: -60px; right: -60px;
      width: 200px; height: 200px; border-radius: 50%;
      background: rgba(255,255,255,0.07);
    }
    .header::after {
      content: ''; position: absolute; bottom: -40px; left: 30%;
      width: 140px; height: 140px; border-radius: 50%;
      background: rgba(139,92,246,0.2);
    }
    .logo-wrap { display: flex; align-items: center; gap: 16px; z-index: 1; }
    .logo-circles { position: relative; width: 44px; height: 44px; }
    .logo-circles::before {
      content: ''; position: absolute; width: 28px; height: 28px; border-radius: 50%;
      background: #3b82f6; top: 0; left: 0;
    }
    .logo-circles::after {
      content: ''; position: absolute; width: 28px; height: 28px; border-radius: 50%;
      background: #8b5cf6; bottom: 0; right: 0;
    }
    .brand { z-index: 1; }
    .brand-name { font-size: 22px; font-weight: 900; letter-spacing: -0.5px; }
    .brand-sub  { font-size: 11px; opacity: 0.6; margin-top: 2px; letter-spacing: 2px; text-transform: uppercase; }
    .report-info { text-align: right; z-index: 1; }
    .report-title { font-size: 20px; font-weight: 900; letter-spacing: -0.5px; }
    .report-badge {
      display: inline-block; margin-top: 6px; padding: 4px 12px;
      background: rgba(255,255,255,0.15); border-radius: 20px;
      font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase;
    }
    .report-meta { font-size: 11px; opacity: 0.55; margin-top: 6px; }

    .kpi-strip {
      display: flex; gap: 0; border-bottom: 1px solid #1e293b;
    }
    .kpi {
      flex: 1; padding: 20px 28px; border-right: 1px solid #1e293b;
      background: #080e2c;
    }
    .kpi:last-child { border-right: none; }
    .kpi-val { font-size: 26px; font-weight: 900; line-height: 1; }
    .kpi-label { font-size: 9px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #64748b; margin-top: 5px; }
    .kpi-blue  .kpi-val { color: #3b82f6; }
    .kpi-purple .kpi-val { color: #8b5cf6; }
    .kpi-green .kpi-val { color: #10b981; }
    .kpi-amber .kpi-val { color: #f59e0b; }

    .body { padding: 36px 48px; background: #020617; }
    .section-header {
      display: flex; align-items: center; gap: 12px;
      margin-bottom: 18px; padding: 14px 18px;
      background: #0f172a; border-radius: 10px;
      border-left: 4px solid #0563f3;
    }
    .section-icon {
      width: 30px; height: 30px; border-radius: 8px;
      background: rgba(5,99,243,0.15); display: flex; align-items: center; justify-content: center;
      font-size: 14px;
    }
    .section-title { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #ffffff; }
    .section-sub { font-size: 10px; color: #64748b; margin-top: 2px; }

    table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 12px; border-radius: 12px; overflow: hidden; }
    thead tr { background: #0563f3; }
    thead th {
      padding: 12px 16px; text-align: left;
      font-weight: 700; font-size: 10px; color: #fff;
      text-transform: uppercase; letter-spacing: 0.8px;
    }
    tbody tr.even { background: #0f172a; }
    tbody tr.odd  { background: #080e2c; }
    tbody td {
      padding: 11px 16px; color: #94a3b8;
      border-bottom: 1px solid #1e293b;
    }
    tbody td:first-child { color: #fff; font-weight: 600; }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover td { background: rgba(5,99,243,0.05); color: #e2e8f0; }

    .footer {
      margin-top: 48px; padding: 20px 48px;
      border-top: 1px solid #1e293b;
      background: #050d20;
      display: flex; justify-content: space-between; align-items: center;
    }
    .footer-brand { display: flex; align-items: center; gap: 8px; }
    .footer-dot { width: 8px; height: 8px; border-radius: 50%; background: #0563f3; }
    .footer-text { font-size: 11px; font-weight: 700; color: #3b82f6; }
    .footer-right { font-size: 10px; color: #475569; }

    .confidential {
      margin: 24px 48px; padding: 14px 18px;
      background: rgba(244,63,94,0.08); border: 1px solid rgba(244,63,94,0.2);
      border-radius: 10px; border-left: 4px solid #f43f5e;
      font-size: 10px; color: #94a3b8;
    }
    .confidential strong { color: #f43f5e; }

    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo-wrap">
      <div class="logo-circles"></div>
      <div class="brand">
        <div class="brand-name">FullStack</div>
        <div class="brand-sub">Academy</div>
      </div>
    </div>
    <div class="report-info">
      <div class="report-title">${reportTitle}</div>
      <div class="report-badge">Premium Report</div>
      <div class="report-meta">Generated: ${dateStr}</div>
    </div>
  </div>

  <div class="kpi-strip">
    <div class="kpi kpi-blue">
      <div class="kpi-val">${data.length}</div>
      <div class="kpi-label">Total Records</div>
    </div>
    <div class="kpi kpi-purple">
      <div class="kpi-val">${columns.length}</div>
      <div class="kpi-label">Data Fields</div>
    </div>
    <div class="kpi kpi-green">
      <div class="kpi-val">${new Date().getFullYear()}</div>
      <div class="kpi-label">Report Year</div>
    </div>
    <div class="kpi kpi-amber">
      <div class="kpi-val">${new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}</div>
      <div class="kpi-label">Report Date</div>
    </div>
  </div>

  <div class="body">
    <div class="section-header">
      <div class="section-icon">📊</div>
      <div>
        <div class="section-title">Report Data</div>
        <div class="section-sub">${data.length} records across ${columns.length} metrics</div>
      </div>
    </div>

    <table>
      <thead><tr>${thead}</tr></thead>
      <tbody>${tbody}</tbody>
    </table>
  </div>

  <div class="confidential">
    <strong>⚠ CONFIDENTIAL:</strong> This document contains personal learning data generated exclusively for the account holder. Do not share or distribute.
  </div>

  <div class="footer">
    <div class="footer-brand">
      <div class="footer-dot"></div>
      <div class="footer-text">FullStack Academy © ${new Date().getFullYear()}</div>
    </div>
    <div class="footer-right">${reportTitle} &nbsp;|&nbsp; ${dateStr} &nbsp;|&nbsp; Confidential</div>
  </div>

  <script>window.onload = () => { window.print(); };<\/script>
</body>
</html>`;

        const win = window.open('', '_blank', 'width=1080,height=760');
        if (!win) { toast.error('Please allow pop-ups to use Print Report.'); return false; }
        win.document.write(html);
        win.document.close();
        return true;
    } catch (error) {
        console.error('Print Export failed:', error);
        toast.error('Failed to open print view.');
        return false;
    }
};

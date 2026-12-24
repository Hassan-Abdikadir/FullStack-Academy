import { jsPDF } from "jspdf";

/**
 * Generates a PDF certificate as a Buffer
 * @param {Object} data
 * @returns {Buffer}
 */
export const generateCertificatePDF = async (data) => {
    const { 
        studentName, 
        courseTitle, 
        date, 
        issueDate,
        certificateId, 
        instructorName,
        durationHours,
        skills,
        qrCodeDataUrl,
        verifyUrl
    } = data;
    
    const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
        compress: true
    });

    const W = 297;
    const H = 210;
    const cx = W / 2; // 148.5

    // ─── 1. WHITE BASE BACKGROUND ──────────────────────────────────
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, H, "F");

    // Very subtle warm off-white center area
    doc.setFillColor(250, 252, 255);
    doc.rect(8, 8, W - 16, H - 16, "F");

    // ─── 2. DIAGONAL GOLD RIBBON (top-right corner) ────────────────
    // Main gold ribbon diagonal
    // Large gold sweep from top-right
    doc.setFillColor(212, 175, 55); // #D4AF37 deep gold
    // Triangle top-right corner ribbon
    doc.triangle(W * 0.55, 0,   W, 0,   W, H * 0.72, "F");

    // Lighter gold highlight stripe over it
    doc.setFillColor(245, 225, 100); // lighter gold
    doc.triangle(W * 0.62, 0,   W * 0.68, 0,   W, H * 0.55, "F");

    // White shimmer stripe cutting through gold
    doc.setFillColor(255, 255, 255, 0.7);
    // simulated with a very light fill
    doc.setFillColor(253, 253, 240);
    doc.triangle(W * 0.72, 0,   W * 0.76, 0,   W, H * 0.34, "F");

    // ─── 3. BLUE RIBBON (bottom-right corner) ─────────────────────
    doc.setFillColor(5, 99, 243); // #0563f3
    doc.triangle(W * 0.68, H,   W, H,   W, H * 0.62, "F");

    // Darker navy accent on blue ribbon
    doc.setFillColor(30, 64, 175); // #1e40af
    doc.triangle(W * 0.76, H,   W * 0.80, H,   W, H * 0.74, "F");

    // ─── 4. LEFT BLUE RIBBON ACCENT ────────────────────────────────
    doc.setFillColor(5, 99, 243, 0.7);
    doc.setFillColor(30, 64, 175);
    // Left narrow ribbon
    doc.triangle(0, 0,   W * 0.12, 0,   0, H * 0.85, "F");

    // Slightly lighter left accent
    doc.setFillColor(59, 130, 246); // #3b82f6
    doc.triangle(0, 0,   W * 0.07, 0,   0, H * 0.52, "F");

    // ─── 5. OUTER BORDER ───────────────────────────────────────────
    // White margin
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, 5, "F");
    doc.rect(0, H - 5, W, 5, "F");
    doc.rect(0, 0, 5, H, "F");
    doc.rect(W - 5, 0, 5, H, "F");

    // Outer dark navy border
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(4);
    doc.rect(5, 5, W - 10, H - 10);

    // Inner gold border
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.8);
    doc.rect(10, 10, W - 20, H - 20);

    // ─── 6. MICROTEXT ANTI-FAKE BORDER ────────────────────────────
    doc.setFontSize(3.2);
    doc.setTextColor(200, 210, 225);
    const micro = "FULLSTACKACADEMY-VERIFIED-CERT-SECURE • ".repeat(18);
    doc.text(micro, 12, 8.5);
    doc.text(micro, 12, H - 7.5);

    // ─── 7. TOP LABEL (Industry Recognized) ───────────────────────
    // Dark pill label
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(cx - 42, 11, 84, 9, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "bold");
    doc.text("INDUSTRY-RECOGNIZED CERTIFICATE", cx, 16.8, { align: "center", charSpace: 1.2 });

    // ─── 8. SHIELD LOGO ───────────────────────────────────────────
    const logoY = 30;
    // Shield background fill
    doc.setFillColor(5, 99, 243);
    doc.moveTo(cx - 7, logoY);
    doc.lineTo(cx + 7, logoY);
    doc.lineTo(cx + 7, logoY + 11);
    doc.lineTo(cx, logoY + 17); 
    doc.lineTo(cx - 7, logoY + 11);
    doc.lineTo(cx - 7, logoY);
    doc.fill();
    // Gold dot center
    doc.setFillColor(212, 175, 55);
    doc.circle(cx, logoY + 7, 2.2, "F");

    // ─── 9. ACADEMY NAME ──────────────────────────────────────────
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(19);
    doc.text("FULLSTACK ACADEMY", cx, 56, { align: "center", charSpace: 1.8 });

    // Subtitle lines
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.setFont("helvetica", "normal");
    doc.text("Hargeisa, Somaliland  •  fullstackacademy.io  •  info@fullstackacademy.io", cx, 62, { align: "center" });

    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.setFont("helvetica", "italic");
    doc.text("Aligned with industry standards. Globally verifiable and recognized for professional competency.", cx, 66.5, { align: "center" });

    // ─── 10. MAIN TITLE "Certificate of Completion" ───────────────
    // Shadow pass
    doc.setTextColor(200, 213, 230);
    doc.setFontSize(46);
    doc.setFont("times", "bolditalic");
    doc.text("Certificate of Completion", cx + 0.5, 83.5, { align: "center" });
    // Main text
    doc.setTextColor(15, 23, 42);
    doc.text("Certificate of Completion", cx, 83, { align: "center" });

    // ─── 11. "THIS CERTIFIES THAT" ──────────────────────────────
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(100, 116, 139);
    doc.text("THIS CERTIFIES THAT", cx, 94, { align: "center", charSpace: 2 });

    // ─── 12. STUDENT NAME ─────────────────────────────────────────
    doc.setTextColor(5, 99, 243);
    doc.setFontSize(48);
    doc.setFont("helvetica", "bold");
    doc.text(studentName.toUpperCase(), cx, 110, { align: "center" });

    // Underline — double rule
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1.5);
    doc.line(62, 117, 235, 117);
    doc.setDrawColor(5, 99, 243);
    doc.setLineWidth(0.7);
    doc.line(62, 116, 235, 116);

    // ─── 13. "HAS SUCCESSFULLY COMPLETED..." ──────────────────────
    doc.setTextColor(71, 85, 105);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("HAS SUCCESSFULLY COMPLETED AND MET ALL REQUIREMENTS FOR", cx, 126, { align: "center", charSpace: 0.4 });

    // ─── 14. COURSE TITLE ─────────────────────────────────────────
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(30);
    doc.setFont("helvetica", "bold");
    doc.text(courseTitle, cx, 139, { align: "center" });

    // ─── 15. GRADE PILL ──────────────────────────────────────────
    doc.setFillColor(253, 246, 226);
    doc.roundedRect(cx - 33, 143, 66, 7, 2, 2, "F");
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.4);
    doc.roundedRect(cx - 33, 143, 66, 7, 2, 2, "S");
    doc.setTextColor(180, 83, 9);
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "bold");
    doc.text("FINAL GRADE: DISTINCTION", cx, 148, { align: "center" });

    // Skills pills (if available)
    let skillsArray = skills ? skills.split(",").map(s => s.trim()).filter(Boolean) : [];
    if (skillsArray.length > 0) {
        let startX = cx - (skillsArray.length * 19);
        doc.setFontSize(7);
        skillsArray.forEach((skill, idx) => {
            doc.setFillColor(241, 245, 249);
            doc.setDrawColor(226, 232, 240);
            doc.setLineWidth(0.3);
            doc.roundedRect(startX + idx * 38 - 17, 153, 34, 5, 1.5, 1.5, "FD");
            doc.setTextColor(71, 85, 105);
            doc.text(`• ${skill}`, startX + idx * 38, 156.5, { align: "center" });
        });
    }

    // ─── 16. LEFT SIGNATURE ───────────────────────────────────────
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.4);
    doc.line(35, 174, 100, 174);

    doc.setTextColor(15, 23, 42);
    doc.setFont("times", "italic");
    doc.setFontSize(24);
    doc.text(instructorName, 67.5, 171, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("AUTHORIZED SIGNATURE", 67.5, 178, { align: "center" });
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.setFont("helvetica", "normal");
    doc.text("Program Director", 67.5, 182, { align: "center" });

    // ─── 17. RIGHT SIGNATURE ──────────────────────────────────────
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.4);
    doc.line(197, 174, 262, 174);

    doc.setTextColor(15, 23, 42);
    doc.setFont("times", "italic");
    doc.setFontSize(24);
    doc.text("Hassan Abdikadir", 229.5, 171, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("HASSAN ABDIKADIR", 229.5, 178, { align: "center" });
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.setFont("helvetica", "normal");
    doc.text("Founder & CEO", 229.5, 182, { align: "center" });

    // ─── 18. DATES (center bottom) ────────────────────────────────
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text(`DURATION: ${date}`, cx, 180, { align: "center" });
    doc.text(`ISSUED ON: ${issueDate}`, cx, 184, { align: "center" });

    // ─── 19. CREDENTIAL STRIP (bottom dark bar) ────────────────────
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(cx - 52, 187.5, 104, 7, 1.5, 1.5, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.text(`Credential ID: FSC-${certificateId ? certificateId.substring(0, 12) : ""} | Version 1.0`, cx, 192, { align: "center", charSpace: 0.4 });

    // ─── 20. QR CODE (top-left) ────────────────────────────────────
    if (qrCodeDataUrl) {
        const qrX = 16;
        const qrY = 16;
        // QR container box
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(qrX, qrY, 34, 40, 2, 2, "F");
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.roundedRect(qrX, qrY, 34, 40, 2, 2, "S");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(5);
        doc.setTextColor(15, 23, 42);
        doc.text("SCAN TO VERIFY", qrX + 17, qrY + 4.5, { align: "center" });

        doc.addImage(qrCodeDataUrl, "PNG", qrX + 4, qrY + 7, 26, 26);

        doc.setFontSize(4.5);
        doc.setTextColor(100, 116, 139);
        const urlStr = verifyUrl ? verifyUrl.replace("http://", "").replace("https://", "") : "";
        doc.text(urlStr, qrX + 17, qrY + 37, { align: "center" });
    }

    // ─── 21. GOLD SEAL (top-right area, inside ribbons) ───────────
    const sealX = 258;
    const sealY = 42;

    // Jagged star outline ring
    doc.setFillColor(212, 175, 55);
    const pts = 24;
    const rOut = 16;
    const rIn  = 13.5;
    for (let i = 0; i < pts; i++) {
        const a1 = (i * 2 * Math.PI) / pts;
        const a2 = ((i + 0.5) * 2 * Math.PI) / pts;
        const x1 = sealX + rOut * Math.cos(a1);
        const y1 = sealY + rOut * Math.sin(a1);
        const x2 = sealX + rIn  * Math.cos(a2);
        const y2 = sealY + rIn  * Math.sin(a2);
        doc.line(x1, y1, x2, y2);
    }

    doc.circle(sealX, sealY, 13.5, "F");

    // Inner cream fill
    doc.setFillColor(255, 250, 235);
    doc.circle(sealX, sealY, 12.5, "F");

    // Gold ring lines
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.35);
    doc.circle(sealX, sealY, 11.5, "S");
    doc.circle(sealX, sealY, 7.5, "S");

    // Seal texts
    doc.setFontSize(4);
    doc.setTextColor(180, 120, 10);
    doc.setFont("helvetica", "bold");
    doc.text("• AUTHENTIC • SECURE •", sealX, sealY - 8.5, { align: "center" });
    doc.text("VERIFIED", sealX, sealY + 11, { align: "center" });

    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text("OFFICIAL", sealX, sealY - 0.5, { align: "center", charSpace: 1 });
    doc.setFontSize(5.5);
    doc.setTextColor(100, 100, 100);
    doc.text(new Date().getFullYear().toString(), sealX, sealY + 4, { align: "center" });

    return Buffer.from(doc.output("arraybuffer"));
};

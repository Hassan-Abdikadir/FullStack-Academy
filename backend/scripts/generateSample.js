import fs from 'fs';
import QRCode from 'qrcode';
import { generateCertificatePDF } from './utils/pdfGenerator.js';

async function generate() {
    const mockId = '662f5c2b9a7b3e1f8a2c1d4e';
    const verifyUrl = `http://localhost:5173/verify-certificate/${mockId.toUpperCase()}`;

    // Generate QR Code
    const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, {
        errorCorrectionLevel: 'H',
        margin: 1,
        color: {
            dark: '#0f172a',
            light: '#ffffff'
        }
    });

    const pdfBuffer = await generateCertificatePDF({
        studentName: "Hassan Abdikadir",
        courseTitle: "Full Stack Web Development",
        date: "Jan 2026 - Apr 2026",
        issueDate: "April 29, 2026",
        certificateId: mockId.toUpperCase(),
        instructorName: "Hassan Abdikadir",
        durationHours: 120,
        skills: "React, Node.js, MongoDB",
        qrCodeDataUrl: qrCodeDataUrl,
        verifyUrl: verifyUrl
    });

    fs.writeFileSync('New_Sample_Certificate.pdf', pdfBuffer);
    console.log('Sample generated successfully: New_Sample_Certificate.pdf');
}

generate().catch(console.error);

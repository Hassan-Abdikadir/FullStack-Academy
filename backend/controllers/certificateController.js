import mongoose from "mongoose";
import Certificate from "../models/Certificate.js";
import Enrollment from "../models/Enrollment.js";
import User from "../models/User.js";
import { generateCertificatePDF } from "../utils/pdfGenerator.js";
import QRCode from 'qrcode';

// @desc    Issue a certificate to a student
// @route   POST /api/certificates
// @access  Private (Admin / System)
export const issueCertificate = async (req, res) => {
    try {
        const { studentId, courseId, certificateUrl } = req.body;

        // Check if already issued
        const existing = await Certificate.findOne({ studentId, courseId });
        if (existing) {
            return res.status(400).json({ message: "Certificate already issued for this course" });
        }

        // Verify enrollment is completed
        const enrollment = await Enrollment.findOne({ studentId, courseId, status: "completed" });
        if (!enrollment) {
            return res.status(400).json({ message: "Student has not completed this course" });
        }

        const certificate = await Certificate.create({
            studentId,
            courseId,
            certificateUrl: certificateUrl || null,
        });

        res.status(201).json({ success: true, data: certificate });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @desc    Get all certificates for the logged-in student
// @route   GET /api/certificates/my
// @access  Private (Student)
export const getMyCertificates = async (req, res) => {
    try {
        const certificates = await Certificate.find({ studentId: req.user._id })
            .populate("courseId", "title thumbnail department");

        res.status(200).json({ success: true, count: certificates.length, data: certificates });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all certificates (Admin)
// @route   GET /api/certificates
// @access  Private (Admin)
export const getAllCertificates = async (req, res) => {
    try {
        const certificates = await Certificate.find()
            .populate("studentId", "fullName email")
            .populate("courseId", "title department")
            .sort({ issuedAt: -1 });

        res.status(200).json({ success: true, count: certificates.length, data: certificates });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get certificate by student and course
// @route   GET /api/certificates/:id
// @access  Private
export const getCertificateById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid certificate ID format" });
        }
        const certificate = await Certificate.findById(req.params.id)
            .populate("studentId", "fullName email")
            .populate("courseId", "title department");

        if (!certificate) {
            return res.status(404).json({ message: "Certificate not found" });
        }

        res.status(200).json({ success: true, data: certificate });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Download certificate as PDF
// @route   GET /api/certificates/:id/download
// @access  Private
export const downloadCertificate = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid certificate ID format" });
        }
        const certificate = await Certificate.findById(req.params.id)
            .populate('studentId', 'fullName')
            .populate('courseId', 'title instructorName totalDuration whatYouWillLearn');

        if (!certificate) {
            return res.status(404).json({ message: 'Certificate not found' });
        }

        const enrollment = await Enrollment.findOne({
            studentId: certificate.studentId._id,
            courseId: certificate.courseId._id,
            status: 'completed'
        });

        // Generate QR code (data URI format)
        const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-certificate/${certificate._id.toString().toUpperCase()}`;
        const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, {
            errorCorrectionLevel: 'H',
            margin: 1,
            color: {
                dark: '#0f172a',  // slate-900
                light: '#ffffff'
            }
        });

        const startDate = enrollment?.enrolledAt ? new Date(enrollment.enrolledAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';
        const endDate = enrollment?.completedAt ? new Date(enrollment.completedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : new Date(certificate.issuedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        const dateRange = startDate && startDate !== endDate ? `${startDate} - ${endDate}` : endDate;

        const durationHours = certificate.courseId.totalDuration ? Math.round(certificate.courseId.totalDuration / 60) : 0;
        const skillsArray = certificate.courseId.whatYouWillLearn || [];
        const skillsString = skillsArray.length > 0 ? skillsArray.slice(0, 4).join(', ') : '';

        const pdfBuffer = await generateCertificatePDF({
            studentName: certificate.studentId.fullName,
            courseTitle: certificate.courseId.title,
            date: dateRange,
            issueDate: new Date(certificate.issuedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            certificateId: certificate._id.toString().toUpperCase(),
            instructorName: certificate.courseId.instructorName || 'Instructor',
            durationHours: durationHours,
            skills: skillsString,
            qrCodeDataUrl: qrCodeDataUrl,
            verifyUrl: verifyUrl
        });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=certificate-${certificate._id}.pdf`);
        res.send(pdfBuffer);
    } catch (error) {
        console.error('PDF Generation Error:', error);
        res.status(500).json({ message: error.message });
    }
};

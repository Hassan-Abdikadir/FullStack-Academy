import Contact from "../models/Contact.js";

// @desc    Submit a new contact message
// @route   POST /api/contacts
// @access  Public
export const submitContact = async (req, res) => {
    try {
        let { name, email, subject, message } = req.body;

        if (req.user) {
            name = name || req.user.fullName;
            email = email || req.user.email;
        }

        // Validation
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        // Create contact submission
        const contact = await Contact.create({
            name,
            email,
            subject,
            message,
            userId: req.user ? req.user._id : null,
        });

        // Notify admin via socket
        if (req.io) {
            req.io.emit('new_ticket', contact);
        }

        res.status(201).json({
            success: true,
            data: contact,
            message: "Your message has been sent successfully. We will get back to you soon.",
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get all contact messages
// @route   GET /api/contacts
// @access  Private/Admin
export const getContacts = async (req, res) => {
    try {
        const contacts = await Contact.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: contacts.length, data: contacts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

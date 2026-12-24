import Newsletter from "../models/Newsletter.js";

// @desc    Subscribe to newsletter
// @route   POST /api/newsletter
// @access  Public
export const subscribeToNewsletter = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required" });
        }

        const existingSubscriber = await Newsletter.findOne({ email });
        if (existingSubscriber) {
            return res.status(400).json({ success: false, message: "Email is already subscribed" });
        }

        const subscriber = await Newsletter.create({ email });
        res.status(201).json({ success: true, data: subscriber, message: "Subscribed successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

import Promotion from "../models/Promotion.js";

// @desc    Create a promotion/coupon
// @route   POST /api/promotions
// @access  Private (Instructor)
export const createPromotion = async (req, res) => {
    try {
        const { courseId, code, discountType, discountValue, expiryDate, usageLimit } = req.body;

        const promotion = await Promotion.create({
            instructorId: req.user._id,
            courseId,
            code,
            discountType,
            discountValue,
            expiryDate,
            usageLimit
        });

        res.status(201).json({ success: true, data: promotion });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get promotions for an instructor
// @route   GET /api/promotions/my
// @access  Private (Instructor)
export const getMyPromotions = async (req, res) => {
    try {
        const promotions = await Promotion.find({ instructorId: req.user._id })
            .populate("courseId", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: promotions.length, data: promotions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all promotions (Admin)
// @route   GET /api/promotions
// @access  Private (Admin/Instructor)
export const getAllPromotions = async (req, res) => {
    try {
        const query = req.user.role === 'admin' ? {} : { instructorId: req.user._id };
        const promotions = await Promotion.find(query)
            .populate("courseId", "title")
            .populate("instructorId", "fullName email")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: promotions.length, data: promotions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a promotion
// @route   DELETE /api/promotions/:id
// @access  Private (Instructor/Admin)
export const deletePromotion = async (req, res) => {
    try {
        const promotion = await Promotion.findById(req.params.id);

        if (!promotion) {
            return res.status(404).json({ message: "Promotion not found" });
        }

        if (req.user.role !== 'admin' && promotion.instructorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await Promotion.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Promotion deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

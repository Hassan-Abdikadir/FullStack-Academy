import Category from "../models/Category.js";
import Course from "../models/Course.js";

// @desc    Get all categories with course count
// @route   GET /api/categories
// @access  Public
export const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });

        // Aggregate course stats per category
        const courses = await Course.find({ isDeleted: { $ne: true } });

        const data = categories.map(cat => {
            const catCourses = courses.filter(c => 
                (c.category && c.category.toLowerCase() === cat.name.toLowerCase()) ||
                (c.department && c.department.toLowerCase() === cat.name.toLowerCase())
            );
            const totalStudents = catCourses.reduce((acc, c) => acc + (c.students?.length || 0), 0);
            const totalRevenue = catCourses.reduce((acc, c) => acc + (c.price * (c.students?.length || 0)), 0);

            return {
                _id: cat._id,
                id: cat._id,
                name: cat.name,
                icon: cat.icon,
                color: cat.color,
                status: cat.status,
                description: cat.description,
                courses: catCourses.length,
                students: totalStudents,
                revenue: totalRevenue,
                createdAt: cat.createdAt
            };
        });

        res.status(200).json({ success: true, count: data.length, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create a category
// @route   POST /api/categories
// @access  Private (Admin)
export const createCategory = async (req, res) => {
    try {
        const { name, icon, color, description } = req.body;

        const exists = await Category.findOne({ name });
        if (exists) {
            return res.status(400).json({ success: false, message: "Category already exists" });
        }

        const category = await Category.create({
            name,
            icon: icon || "📚",
            color: color || "#0563f3",
            description: description || ""
        });

        res.status(201).json({ success: true, data: category });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private (Admin)
export const updateCategory = async (req, res) => {
    try {
        const { name, icon, color, status, description } = req.body;

        const category = await Category.findByIdAndUpdate(
            req.params.id,
            { ...(name && { name }), ...(icon && { icon }), ...(color && { color }), ...(status && { status }), ...(description !== undefined && { description }) },
            { returnDocument: 'after', runValidators: true }
        );

        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }

        res.status(200).json({ success: true, data: category });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private (Admin)
export const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }

        res.status(200).json({ success: true, message: "Category deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

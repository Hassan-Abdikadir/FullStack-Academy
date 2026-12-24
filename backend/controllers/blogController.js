import Blog from "../models/Blog.js";

// @desc    Get all blogs with search and filtering
// @route   GET /api/blogs
// @access  Public
export const getAllBlogs = async (req, res) => {
    try {
        const { category, tag, search } = req.query;
        let query = { isDeleted: { $ne: true } };

        if (category) {
            query.category = category;
        }

        if (tag) {
            query.tags = { $in: [tag] };
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { excerpt: { $regex: search, $options: "i" } },
                { content: { $regex: search, $options: "i" } },
            ];
        }

        const blogs = await Blog.find(query).sort({ publishedDate: -1 });
        res.status(200).json({ success: true, count: blogs.length, data: blogs });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get featured blogs (latest 4)
// @route   GET /api/blogs/featured
// @access  Public
export const getFeaturedBlogs = async (req, res) => {
    try {
        // In a real app, you might have a 'isFeatured' flag. 
        // For now, we'll take the latest 4 posts as featured.
        const blogs = await Blog.find({ isDeleted: { $ne: true } }).sort({ publishedDate: -1 }).limit(4);
        res.status(200).json({ success: true, data: blogs });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get popular blogs sorted by views
// @route   GET /api/blogs/popular
// @access  Public
export const getPopularBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find({ isDeleted: { $ne: true } }).sort({ views: -1, likes: -1 }).limit(5);
        res.status(200).json({ success: true, data: blogs });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get a single blog by slug
// @route   GET /api/blogs/:slug
// @access  Public
export const getBlogBySlug = async (req, res) => {
    try {
        const blog = await Blog.findOne({ slug: req.params.slug });

        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }

        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Increment blog views
// @route   PATCH /api/blogs/:id/view
// @access  Public
export const incrementViews = async (req, res) => {
    try {
        const blog = await Blog.findByIdAndUpdate(
            req.params.id,
            { $inc: { views: 1 } },
            { returnDocument: 'after' }
        );

        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }

        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Like a blog
// @route   PATCH /api/blogs/:id/like
// @access  Public
export const likeBlog = async (req, res) => {
    try {
        const blog = await Blog.findByIdAndUpdate(
            req.params.id,
            { $inc: { likes: 1 } },
            { returnDocument: 'after' }
        );

        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }

        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

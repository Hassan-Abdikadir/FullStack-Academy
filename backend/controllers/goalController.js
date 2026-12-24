import User from "../models/User.js";

// @desc    Get all goals for a student
// @route   GET /api/users/goals
// @access  Private
export const getMyGoals = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("goals");
        res.status(200).json({ success: true, data: user.goals });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a new goal
// @route   POST /api/users/goals
// @access  Private
export const addGoal = async (req, res) => {
    try {
        const { title, category, deadline, color } = req.body;
        const user = await User.findById(req.user._id);
        
        user.goals.push({ title, category, deadline, color });
        await user.save();
        
        res.status(201).json({ success: true, data: user.goals[user.goals.length - 1] });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update goal (progress or status)
// @route   PUT /api/users/goals/:id
// @access  Private
export const updateGoal = async (req, res) => {
    try {
        const { progress, done, title, category, deadline } = req.body;
        const user = await User.findById(req.user._id);
        
        const goal = user.goals.id(req.params.id);
        if (!goal) return res.status(404).json({ message: "Goal not found" });
        
        if (progress !== undefined) goal.progress = progress;
        if (done !== undefined) goal.done = done;
        if (title) goal.title = title;
        if (category) goal.category = category;
        if (deadline) goal.deadline = deadline;
        
        await user.save();
        res.status(200).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a goal
// @route   DELETE /api/users/goals/:id
// @access  Private
export const deleteGoal = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        user.goals.pull({ _id: req.params.id });
        await user.save();
        res.status(200).json({ success: true, message: "Goal removed" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

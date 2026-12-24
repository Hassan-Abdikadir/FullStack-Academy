import Setting from "../models/Setting.js";
import Log from "../models/Log.js";

// @desc    Get system settings
// @route   GET /api/admin/settings
// @access  Private (Admin)
export const getSettings = async (req, res) => {
    try {
        let settings = await Setting.findOne();
        
        // If no settings document exists yet, create the default one
        if (!settings) {
            settings = await Setting.create({});
        }

        res.status(200).json({ success: true, data: settings });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update system settings
// @route   PUT /api/admin/settings
// @access  Private (Admin)
export const updateSettings = async (req, res) => {
    try {
        let settings = await Setting.findOne();

        if (!settings) {
            settings = new Setting(req.body);
            await settings.save();
        } else {
            // Update fields
            Object.assign(settings, req.body);
            await settings.save();
        }

        // Log the change
        await Log.create({
            userId: req.user._id,
            action: "SETTINGS_UPDATED",
            message: "System configuration settings were updated by admin.",
            type: "system",
            ipAddress: req.ip
        });

        res.status(200).json({ success: true, data: settings, message: "Settings updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

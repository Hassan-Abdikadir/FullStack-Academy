import Payment from "../models/Payment.js";
import User from "../models/User.js";
import Course from "../models/Course.js";

// Helper function to convert JSON Array to CSV string
const jsonToCSV = (jsonArray) => {
    if (!jsonArray || !jsonArray.length) return "";
    const keys = Object.keys(jsonArray[0]);
    const csvContent = [
        keys.join(","), // Header row
        ...jsonArray.map(item => 
            keys.map(key => {
                let val = item[key];
                if (val === null || val === undefined) val = "";
                val = String(val).replace(/"/g, '""'); // Escape double quotes
                if (val.search(/("|,|\n)/g) >= 0) val = `"${val}"`; // Quote fields with special chars
                return val;
            }).join(",")
        )
    ].join("\n");
    return csvContent;
};

// @desc    Generate CSV Report
// @route   GET /api/admin/reports/csv
// @access  Private (Admin)
export const generateReportCSV = async (req, res) => {
    try {
        const { type } = req.query; // financial, users, courses
        let data = [];
        let filename = "report.csv";

        if (type === "financial") {
            const payments = await Payment.find().populate("userId", "email").populate("courseId", "title").lean();
            data = payments.map(p => ({
                Transaction_ID: p.transactionId || p._id.toString(),
                Date: p.createdAt ? p.createdAt.toISOString() : "",
                User_Email: p.userId?.email || "Unknown",
                Course_Title: p.courseId?.title || "Unknown",
                Amount: p.amount || 0,
                Status: p.status || "completed"
            }));
            filename = "financial_summary.csv";
        } 
        else if (type === "users") {
            const users = await User.find().lean();
            data = users.map(u => ({
                User_ID: u._id.toString(),
                Full_Name: u.fullName || "",
                Email: u.email || "",
                Role: u.role || "student",
                Joined_Date: u.createdAt ? u.createdAt.toISOString() : "",
                Status: u.isActive ? "Active" : "Suspended"
            }));
            filename = "user_growth_report.csv";
        }
        else if (type === "courses") {
            const courses = await Course.find().populate("instructorId", "fullName").lean();
            data = courses.map(c => ({
                Course_ID: c._id.toString(),
                Title: c.title || "",
                Instructor: c.instructorId?.fullName || "Unknown",
                Department: c.department || "General",
                Level: c.level || "Beginner",
                Price: c.price || 0,
                Status: c.status || "draft"
            }));
            filename = "course_metrics.csv";
        } else {
            return res.status(400).json({ message: "Invalid report type requested." });
        }

        const csvData = jsonToCSV(data);

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
        res.status(200).send(csvData);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

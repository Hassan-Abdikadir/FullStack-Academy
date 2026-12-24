import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        subtitle: {
            type: String,
            default: "",
        },
        description: {
            type: String,
            required: true,
        },
        requirements: {
            type: [String],
            default: [],
        },
        whatYouWillLearn: {
            type: [String],
            default: [],
        },
        department: {
            type: String,
            required: true,
            set: v => {
                if (!v) return "Frontend";
                const s = String(v).trim();
                if (s.toLowerCase().includes("front")) return "Frontend";
                if (s.toLowerCase().includes("back")) return "Backend";
                if (s.toLowerCase().includes("data")) return "Databases";
                if (s.toLowerCase().includes("api")) return "APIs";
                if (s.toLowerCase().includes("mobile")) return "Mobile Development";
                if (s.toLowerCase().includes("cyber") || s.toLowerCase().includes("sec")) return "Cybersecurity";
                if (s.toLowerCase().includes("ai") || s.toLowerCase().includes("machine")) return "AI & Machine Learning";
                if (s.toLowerCase().includes("devops") || s.toLowerCase().includes("cloud")) return "DevOps & Cloud";
                if (s.toLowerCase().includes("bus")) return "Business & IT";
                return s;
            }
        },
        level: {
            type: String,
            default: "beginner",
            set: v => {
                if (!v) return "beginner";
                const s = String(v).toLowerCase();
                if (s.includes("begin")) return "beginner";
                if (s.includes("interm")) return "intermediate";
                if (s.includes("advan")) return "advanced";
                return "all levels";
            }
        },
        language: {
            type: String,
            default: "English & Somali",
            set: v => v ? String(v).trim() : "English & Somali"
        },
        promoVideoUrl: {
            type: String,
            default: null,
        },
        targetAudience: {
            type: [String],
            default: [],
        },
        instructorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        instructorName: {
            type: String,
            default: "",
        },
        price: {
            type: Number,
            default: 0, // 0 = Free, > 0 = Paid
        },
        thumbnail: {
            type: String,
            default: null,
        },
        totalLessons: {
            type: Number,
            default: 0,
        },
        totalDuration: {
            type: Number,
            default: 0, // In minutes
        },
        isPublished: {
            type: Boolean,
            default: true,
        },
        status: {
            type: String,
            enum: ["draft", "published", "rejected", "review"],
            default: "published",
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        deletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true, // Automatically manages createdAt and updatedAt
        collection: "courses",
    }
);

// Search and Performance Indexes
courseSchema.index({ title: "text", description: "text" });
courseSchema.index({ status: 1, department: 1, level: 1 });
courseSchema.index({ instructorId: 1 });

// Cascade delete related entities when a course is deleted
courseSchema.pre('findOneAndDelete', async function(next) {
    const courseId = this.getQuery()['_id'];
    if (!courseId) return next();
    
    try {
        // Using mongoose.models to avoid circular imports
        const models = mongoose.models;
        const deleteOps = [];
        
        if (models.Lesson) deleteOps.push(models.Lesson.deleteMany({ courseId }));
        if (models.Quiz) deleteOps.push(models.Quiz.deleteMany({ courseId }));
        if (models.Review) deleteOps.push(models.Review.deleteMany({ courseId }));
        if (models.Assignment) deleteOps.push(models.Assignment.deleteMany({ courseId }));
        if (models.LiveSession) deleteOps.push(models.LiveSession.deleteMany({ courseId }));
        if (models.Enrollment) deleteOps.push(models.Enrollment.deleteMany({ courseId }));
        if (models.Payment) deleteOps.push(models.Payment.deleteMany({ courseId }));
        
        await Promise.all(deleteOps);
        next();
    } catch (err) {
        next(err);
    }
});

const Course = mongoose.model("Course", courseSchema, "courses");

export default Course;

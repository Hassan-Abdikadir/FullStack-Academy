import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const userSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true },
        username: { type: String },
        email: { type: String, required: true, unique: true },
        password: {
            type: String,
            required: function () { return !this.googleId && !this.microsoftId && !this.githubId; }
        },
        googleId: { type: String, unique: true, sparse: true },
        microsoftId: { type: String, unique: true, sparse: true },
        githubId: { type: String, unique: true, sparse: true },
        role: { type: String, enum: ["student", "instructor", "admin"], default: "student" },
        instructorType: { type: String, enum: ["subscription", "community", null], default: null },
        isVerified: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        instructorStatus: {
            type: String,
            enum: ["none", "pending", "approved", "rejected"],
            default: "none"
        },
        lastApplicationDate: { type: Date, default: null },
        avatar: { type: String, default: "" },
        phone: { type: String },
        bio: { type: String, default: "" },
        location: { type: String, default: "" },
        website: { type: String, default: "" },
        company: { type: String, default: "" },
        roleTitle: { type: String, default: "" },
        address: { type: String, default: "" },
        dob: { type: Date, default: null },

        social: {
            github: { type: String, default: "" },
            linkedin: { type: String, default: "" },
            twitter: { type: String, default: "" },
            youtube: { type: String, default: "" },
            instagram: { type: String, default: "" }
        },

        // Gamification
        points: { type: Number, default: 0 },
        level: { type: Number, default: 1 },
        badges: [
            {
                name: String,
                icon: String,
                awardedAt: { type: Date, default: Date.now }
            }
        ],
        loginStreak: { type: Number, default: 0 },

        preferences: {
            emailNotifications: { type: Boolean, default: true },
            pushNotifications: { type: Boolean, default: false },
            courseUpdates: { type: Boolean, default: true },
            newsletterSubscribed: { type: Boolean, default: false },
            language: { type: String, default: "English" },
            timezone: { type: String, default: "UTC" },
            profileVisibility: { type: String, enum: ["public", "students", "private"], default: "public" },
            loginAlerts: { type: Boolean, default: true },
            autoLockTime: { type: String, default: "15" },
            skills: [{ type: String }]
        },
        enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
        createdCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
        wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
        goals: [
            {
                title: { type: String, required: true },
                category: { type: String, default: 'Course' },
                deadline: { type: Date },
                progress: { type: Number, default: 0 },
                done: { type: Boolean, default: false },
                color: { type: String, default: '#0563f3' },
                createdAt: { type: Date, default: Date.now }
            }
        ],
        twoFactorEnabled: { type: Boolean, default: false },
        twoFactorSecret: { type: String, default: null },
        sessions: [
            {
                device: String,
                os: String,
                location: String,
                ip: String,
                lastActive: { type: Date, default: Date.now },
            }
        ],
        webAuthnCredentials: [
            {
                credentialID: { type: Buffer, required: true },
                publicKey: { type: Buffer, required: true },
                counter: { type: Number, default: 0 },
                transports: [{ type: String }],
                createdAt: { type: Date, default: Date.now }
            }
        ],
        currentWebAuthnChallenge: { type: String, default: null },
        biometricType: { type: String, enum: ["password", "fingerprint", "face", "hybrid"], default: "password" },
        recoveryKey: { type: String, default: null },
        faceBiometric: {
            enabled: { type: Boolean, default: false },
            faceHash: { type: String, default: null },
            registeredAt: { type: Date, default: null }
        },
        // Instructor Finance (Phase 2)
        totalEarnings: { type: Number, default: 0 },
        availableBalance: { type: Number, default: 0 },
        pendingClearance: { type: Number, default: 0 },
        totalWithdrawn: { type: Number, default: 0 },
        resetPasswordToken: String,
        resetPasswordExpire: Date,
        verificationToken: String,
        verificationTokenExpire: Date,
        lastLoginDate: { type: Date, default: null },
        isDeleted: { type: Boolean, default: false },
        deletedAt: { type: Date, default: null },
    },
    {
        timestamps: true,
        collection: "users",
    }
);

// Hash password before saving
userSchema.pre("save", async function () {
    // Limit sessions array to 10 latest sessions
    if (this.sessions && this.sessions.length > 10) {
        this.sessions = this.sessions.slice(-10);
    }

    if (!this.isModified("password") || !this.password) return;

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
    if (!this.password || !enteredPassword) return false;
    return await bcrypt.compare(enteredPassword, this.password);
};

// Reset Password Code (4 digits)
userSchema.methods.getResetPasswordToken = function () {
    const resetCode = Math.floor(1000 + Math.random() * 9000).toString();
    this.resetPasswordToken = crypto.createHash('sha256').update(resetCode).digest('hex');
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
    return resetCode;
};

// Email Verification Token
userSchema.methods.getVerificationToken = function () {
    const verificationToken = crypto.randomBytes(20).toString('hex');
    this.verificationToken = crypto.createHash('sha256').update(verificationToken).digest('hex');
    this.verificationTokenExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    return verificationToken;
};

// Cascade delete related entities when a user is deleted
userSchema.pre('findOneAndDelete', async function (next) {
    const userId = this.getQuery()['_id'];
    if (!userId) return next();

    try {
        const models = mongoose.models;
        const deleteOps = [];

        if (models.Course) deleteOps.push(models.Course.deleteMany({ instructorId: userId }));
        if (models.Enrollment) deleteOps.push(models.Enrollment.deleteMany({ studentId: userId }));
        if (models.Review) deleteOps.push(models.Review.deleteMany({ userId }));
        if (models.Payment) deleteOps.push(models.Payment.deleteMany({ studentId: userId }));

        await Promise.all(deleteOps);
        next();
    } catch (err) {
        next(err);
    }
});

const User = mongoose.model("User", userSchema, "users");
export default User;

import mongoose from "mongoose";

const settingSchema = new mongoose.Schema({
    // Using a singleton document approach
    isInitialized: { type: Boolean, default: true, unique: true },
    
    // Identity
    platformName: { type: String, default: "FullStack Academy" },
    contactEmail: { type: String, default: "support@fullstackacademy.com" },
    defaultCurrency: { type: String, default: "USD" },
    
    // Security
    allowRegistrations: { type: Boolean, default: true },
    requireEmailVerification: { type: Boolean, default: true },
    
    // Integrations
    stripeSecretKey: { type: String, default: "" },
    stripePublishableKey: { type: String, default: "" },

    // AI Configuration (V2)
    aiModel: { type: String, default: "gemini-1.5-pro" },
    aiSystemPrompt: { type: String, default: "You are a professional educational assistant for FullStack Academy." },
    
    // Branding & Theme (V2)
    themePrimaryColor: { type: String, default: "#0563f3" },
    platformLogo: { type: String, default: "" },
    
    // System Status (V2)
    isMaintenanceMode: { type: Boolean, default: false },
    maintenanceMessage: { type: String, default: "The platform is currently undergoing scheduled maintenance. Please check back soon." }
}, { 
    timestamps: true,
    collection: "settings"
});

export default mongoose.model("Setting", settingSchema, "settings");

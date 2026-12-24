import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from current directory
dotenv.config({ path: path.join(__dirname, ".env") });

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("GEMINI_API_KEY not found in .env");
    process.exit(1);
}

console.log("Using API Key starting with:", apiKey.substring(0, 8));

const genAI = new GoogleGenerativeAI(apiKey);

async function verify() {
    const models = [
        process.env.GEMINI_MODEL || "gemini-2.5-flash",
        "gemini-2.5-flash-lite"
    ];
    
    const results = {};
    
    for (const modelName of models) {
        try {
            console.log(`Testing model: ${modelName}...`);
            const model = genAI.getGenerativeModel({ model: modelName });
            const prompt = "Say hello!";
            const result = await model.generateContent(prompt);
            const response = await result.response;
            results[modelName] = { success: true, text: response.text() };
        } catch (error) {
            results[modelName] = { 
                success: false, 
                status: error.status, 
                statusText: error.statusText,
                message: error.message 
            };
        }
    }
    
    import('fs').then(fs => {
        fs.writeFileSync('tmp_test_results.json', JSON.stringify(results, null, 2));
        console.log("Wrote all test results to tmp_test_results.json");
    });
}

verify();

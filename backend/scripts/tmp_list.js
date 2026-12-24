import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

const key = process.env.GEMINI_API_KEY;
console.log("Using API Key starts with:", key ? key.substring(0, 8) : "none");

async function run() {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
    const data = await res.json();
    fs.writeFileSync('tmp_out.json', JSON.stringify(data, null, 2));
    console.log("Wrote model list to tmp_out.json");
  } catch (err) {
    console.error("Error:", err);
  }
}
run();

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Lesson from './models/Lesson.js';
dotenv.config();
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const l = await Lesson.findOne({ videoUrl: { $ne: null } });
  console.log("URL IS:", l.videoUrl);
  process.exit(0);
});

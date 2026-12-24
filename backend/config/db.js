import mongoose from "mongoose";
import { config } from "./config.js";
import chalk from "chalk";

const ConnectDB = async () => {
    try {
        mongoose.connection.on('disconnected', () => {
            console.log(`${chalk.yellow.bold('MongoDB')} Disconnected! Trying to reconnect...`);
        });

        mongoose.connection.on('reconnected', () => {
            console.log(`${chalk.green.bold('MongoDB')} Reconnected Successfully`);
        });

        await mongoose.connect(config.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        // Logging is now handled inside server.js for cleaner output
    } catch (error) {
        console.log(`${chalk.red.bold('MongoDB')} Connection Failed: ${error.message}`);
        process.exit(1);
    }
};

export default ConnectDB;
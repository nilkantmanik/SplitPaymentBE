import dotenv from "dotenv";
dotenv.config()


import app from "./app";
// import { seeder } from "./Seeder/seeder";

// internal imports
import connectDB from "./config/Db";



const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
    // seeder()
})


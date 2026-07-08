import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // Fallback to local MongoDB if environment variable is not set
    const connStr = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quiz-app';
    const conn = await mongoose.connect(connStr);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;

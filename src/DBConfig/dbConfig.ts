import mongoose from "mongoose";
import logger from "@/helpers/logger"

const MONGO_URI = process.env.MONGO_URI

if(!MONGO_URI) throw new Error("MONGO_URI is not defined")

type MongooseCache = {
    conn: typeof mongoose | null,
    promise: Promise<typeof mongoose> | null
}

const globalWithMongoose = globalThis as typeof globalThis & {
    mongoose: MongooseCache | undefined
}

const cached = globalWithMongoose.mongoose ?? {
    conn: null,
    promise: null
}

globalWithMongoose.mongoose=cached


export async function connectDB(){
    if (mongoose.connection.readyState === 1) {
        return mongoose;
    }

    if(!cached.promise){
        cached.promise = mongoose.connect(MONGO_URI!)
    }

    try{
        cached.conn = await cached.promise;

        logger.info("MongoDB connected successfully")

        return cached.conn
        
    }
    catch (error){
        cached.promise=null

        console.error("MongoDB connection failed", error);

        throw error
    }
}
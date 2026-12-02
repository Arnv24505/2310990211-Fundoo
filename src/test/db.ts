import mongoose from "mongoose"
import { MongoMemoryServer } from "mongodb-memory-server";

let mongod: MongoMemoryServer

export async function startDB() {
    mongod = await MongoMemoryServer.create()
    process.env.MONGO_URI = mongod.getUri()
    await mongoose.connect(process.env.MONGO_URI!)
}

export async function stopDB() {
    await mongoose.disconnect()
    await mongod.stop()
}

export async function clearDB() {
    const { collections } = mongoose.connection
    for(const name in collections) await collections[name].deleteMany({})
}
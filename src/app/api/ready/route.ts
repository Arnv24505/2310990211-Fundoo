import { connectDB } from "@/DBConfig/dbConfig";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

export async function GET(){
    try{
        await connectDB()
        await mongoose.connection.db?.admin().ping()
        return NextResponse.json({status:"ready"})
    }
    catch{
        return NextResponse.json({status:"not ready"}, {status: 503})
    }
}
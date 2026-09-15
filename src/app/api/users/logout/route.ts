import { connectDB } from "@/DBConfig/dbConfig";
import { NextRequest, NextResponse } from "next/server";
import jwt from 'jsonwebtoken'
import User from "@/models/userModel";
import logger from "@/helpers/logger";


const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET ?? ""

if(!refreshTokenSecret){
    throw new Error(
        "REFRESH_TOKEN_SECRET is not defined"
    )
}

export async function POST(request:NextRequest) {
    try {
        await connectDB()

        const refreshToken = request.cookies.get(
            "refreshToken"
        )?.value

        if(refreshToken){
            try {
                const decoded = jwt.verify(refreshToken, refreshTokenSecret) as {id: String}

                await User.findByIdAndUpdate(
                    decoded.id,
                    {
                        $unset:{
                            refreshToken: 1,
                        },
                    }
                )
            } catch (error) {
                logger.debug("Refresh Token already expired")

                const response = NextResponse.json({
                    message: "Logout successfully",
                    success: true,
                })

                response.cookies.set(
                    "refreshToken",
                    "",
                    {
                        httpOnly: true,
                        expires: new Date(0),
                        path:"/"
                    }
                )

                logger.info("User logged out succcessfully")

                return response
            }
        }
    } catch (error) {
        logger.error(
            "Logout Failed",
            error
        )

        return NextResponse.json(
            {
                error: "Logout failed",
            },
            {
                status: 500,
            }
        )
    }
}
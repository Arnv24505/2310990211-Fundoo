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
            let decoded: {id: string} | undefined

            try {
                decoded = jwt.verify(refreshToken, refreshTokenSecret) as {id: string}
            } catch (error) {
                if (!(error instanceof jwt.JsonWebTokenError)) {
                    throw error
                }

                logger.debug("Refresh Token already expired")
            }

            if (decoded?.id) {
                await User.findByIdAndUpdate(
                    decoded.id,
                    {
                        $unset:{
                            refreshToken: 1,
                        },
                    }
                )
            }
        }

        const response = NextResponse.json({
            message: "Logout successfully",
            success: true,
        })

        for (const name of ["token", "refreshToken"]) {
            response.cookies.set(name, "", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                expires: new Date(0),
                path: "/",
            })
        }

        logger.info("User logged out successfully")
        return response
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
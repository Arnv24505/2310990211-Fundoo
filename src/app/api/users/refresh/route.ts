import { connectDB } from "@/DBConfig/dbConfig";
import { createAccessToken, createRefreshToken, verifyRefreshToken } from "@/helpers/auth";
import logger from "@/helpers/logger";
import User from "@/models/userModel";
import { createUseCacheTracker } from "next/dist/build/webpack/plugins/telemetry-plugin/use-cache-tracker-utils";
import { NextRequest, NextResponse } from "next/server";
import { createTestAccount } from "nodemailer";

export async function POST(
    request: NextRequest
){
    try{
        await connectDB()
        const refreshToken = request.cookies.get(
            "refreshToken"
        )?.value

        if(!refreshToken){
            logger.warn(
                "Request Failed: refresh token missing"
            );

            return NextResponse.json(
                {
                    error: "Refresh Token required",
                },
                {
                    status: 401,
                }
            )
        }

        const decoded = verifyRefreshToken(refreshToken)

        const user = await User.findById(decoded.id)

        if(!user || user.refreshToken!==refreshToken){
            logger.warn(
                "Refresh failed: invalid refresh token"
            )
            
            return NextResponse.json(
                {
                    error: "invalid refresh token"
                },
                {
                    status: 401,
                }
            )
        }

        const newAccessToken = createAccessToken(
            user._Id.toString()
        )

        const newRefreshToken = createRefreshToken(
            user._Id.toString()
        )

        user.refreshToken = newRefreshToken

        await user.save()

        const response = NextResponse.json({
            message: "Token refreshd successfully"
        })

        response.cookies.set(
            "token",
            newAccessToken,
            {
                httpOnly: true,
                secure: process.env.NODE_ENV==="production",
                sameSite: "lax",
                maxAge: 60*15,
                path: "/",
            }
        );

        response.cookies.set(
            "refreshToken",
            newRefreshToken,
            {
                httpOnly: true,
                secure: process.env.NODE_ENV==="production",
                sameSite: "lax",
                maxAge: 60*60*24*7,
                path: "/",
            }
        )

        logger.info(
            "Token refreshed successfully",
            {
                userId: user._id.toString(),
            }
        )

        return response
    }
    catch(error:any){
        logger.warn(
            "Refresh token failed"
        )

        return NextResponse.json(
            {
                error: "Invalid or expired refresh token",
            },
            {
                status: 401,
            }
        )
    }
}
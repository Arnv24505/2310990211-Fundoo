import {connectDB} from '@/DBConfig/dbConfig'
import User from '@/models/userModel'
import { NextRequest, NextResponse } from 'next/server'
import { getdatafromtoken } from '@/helpers/getdatafromtoken'
import logger from '@/helpers/logger'


export async function POST(request: NextRequest){
    try {
        await connectDB()
        
        const userId = getdatafromtoken(request)

        const user = await User.findById(
            userId
        ).select(
            "-password -verifyToken -verifyTokenExpiry -forgotPasswordToken -forgotPasswordTokenExpiry -refreshToken"
        )

        if(!user){
            logger.warn(
                "Current user not found",
                {
                    userId,
                }
            )

            return NextResponse.json(
                {
                    error: "User Not Found",
                },
                {
                    status: 404,
                }
            )

            logger.debug(
                "Current user retrieved",
                {
                    userId,
                }
            )

            return NextResponse.json({
                message: "User Found",
                data: user,
            })
        }
    } catch (error) {
        logger.error(
            "Get current user failed",
            error
        )

        return NextResponse.json(
            {
                error: "Authentication required",
            },
            {
                status: 401
            }
        )
    }
    
}
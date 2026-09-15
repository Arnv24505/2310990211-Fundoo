import {connectDB} from '@/DBConfig/dbConfig'
import logger from '@/helpers/logger'
import User from '@/models/userModel'
import { NextRequest, NextResponse } from 'next/server'


async function verifyEmail(Token:String) {
    const user = await User.findOne({
        verifyToken: Token,
        verifyTokenExpiry: {
            $gt: new Date(),
        },
    })
    
    if(!user){
        return null
    }

    user.isVerified = true
    user.verifyToken = undefined
    user.verifyTokenExpiry = undefined

    await user.save()

    return user
}

export async function POST(request: NextRequest){
    try {
        await connectDB()
        const {token} = await request.json()
        
        if(!token){
            return NextResponse.json(
                {
                    error: "Token is required",
                },
                {
                    status: 400,
                }
            )
        }
        
        const user = await verifyEmail(token);

        if(!user){
            logger.warn("Email verification failed: invalid token")

            return NextResponse.json(
                {
                    error: "Invalid or expired token",
                },
                {
                    status: 400,
                }
            )
        }

        return NextResponse.json(
            {
                message: "Email verification succesfully",
                success: true
            },
            {
                status: 200
            }
        )

    } catch (error:any) {
        logger.error(
            "Email verification failed",
            error
        )

        return NextResponse.json(
            {
                error: "Internal Server Error"
            },
            {
                status: 500
            }
        )
    }
}

export async function GET(request:NextRequest) {
    try {
        await connectDB()
        const token = request.nextUrl.searchParams.get("token")
        
        if(!token){
            return NextResponse.json(
                {
                    error: "Token is required",
                },
                {
                    status: 400,
                }
            )
        }
        
        const user = await verifyEmail(token);
    
        if(!user){
            logger.warn("Email verification failed: invalid token")
    
            return NextResponse.json(
                {
                    error: "Invalid or expired token",
                },
                {
                    status: 400,
                }
            )
        }
    
        return NextResponse.json(
            {
                message: "Email verification succesfully",
                success: true
            },
            {
                status: 200
            }
        )
    
    } catch (error:any) {
        logger.error(
            "Email verification failed",
            error
        )
    
        return NextResponse.json(
            {
                error: "Internal Server Error"
            },
            {
                status: 500
            }
        )
    }
    
}
import {connectDB} from '@/DBConfig/dbConfig'
import User from '@/models/userModel'
import bcryptjs from 'bcryptjs'
import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import logger from '@/helpers/logger'
import { createAccessToken, createRefreshToken } from '@/helpers/auth'


export async function POST(request: NextRequest){
    try {
        await connectDB()
        const reqBody = await request.json()
        const { email, password } = reqBody

        
        logger.debug(
            "Login request recieved",
            {
                email,
            }
        )
        
        if(!email || !password){
            logger.warn(
                "Login failed: missing credentials"
            )
            
            return NextResponse.json(
                {
                    error: "Email and password are required",
                },
                {
                    status: 400,
                }
            )
        }
        const user = await User.findOne({
            email: email.tolowerCase()
        })

        if(!user){
            logger.warn(
                "Login failed: user not found",
                {
                    email,
                }
            )
            return NextResponse.json(
                {
                    error: "Invalid Credentials"
                }, 
                {
                    status: 401
                }
            )
        }

        const validPassword = await bcryptjs.compare(password, user.password)
        
        if(!validPassword){
            logger.warn(
                "Login failed: invalid password",
                {
                    userId:user._Id.toString(),
                }
            )

            return NextResponse.json(
                {
                    error: "Invalid credentials"
                }, 
                {
                    status: 401
                }
            )
        }

        const AccessToken = createAccessToken(user._id.toString())
        const RefreshToken = createRefreshToken(user._id.toString())

        user.refreshToken = RefreshToken

        await user.save()

        const response = NextResponse.json({
            message: "User logged in successfully",
            success: true
        })
        
        response.cookies.set(
            "token", 
            AccessToken,
            {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 60*15,
                path: "/",
            }
        )

        response.cookies.set(
            "refreshToken", 
            RefreshToken,
            {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 60*60*24*7,
                path: "/",
            }
        )

        logger.info(
            "User logged in successfully",
            {
                userId: user._id.toString(),
            }
        )
        return response;
    } catch (error: any) {
        logger.error(
            "Login failed",
            error
        )
        return NextResponse.json(
            {
                error: "Internal server error"
            },
            {
                status: 500
            }
        )
    }
}
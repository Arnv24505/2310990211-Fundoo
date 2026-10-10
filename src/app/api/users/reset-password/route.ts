import { connectDB } from "@/DBConfig/dbConfig";
import logger from "@/helpers/logger";
import User from "@/models/userModel";
import bcryptjs from "bcryptjs";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request:NextRequest) {
  try {
    await connectDB()

    const{token, newPassword} = await request.json()

    if(!token || !newPassword){
      return NextResponse.json(
        {
          error: "Token and new password are required"
        },
        {
          status: 400,
        }
      )
    }

    if(newPassword.length<6){
      return NextResponse.json(
        {
          error:"password must be atleast 6 characters"
        },
        {
          status: 400,
        }
      )
    }

    const user = await User.findOne({
      forgotPasswordToken: token,

      forgotPasswordTokenExpiry: {
        $gt: new Date(),
      } 
    })

    if(!user){
      logger.warn("Password reset failed: invalid token")

      return NextResponse.json(
        {
          error: "Invalid or expired token",
        },
        {
          status: 400,
        }
      )
    }

    const hashedPassword = await bcryptjs.hash(newPassword, 10)

    user.password=hashedPassword

    user.forgotPasswordToken = undefined

    user.forgotPasswordTokenExpiry = undefined

    user.refreshToken = undefined

    await user.save()

    logger.info(
      "Password reset successfully",
      {
        userId: user._id.toString(),
      }
    )

    return NextResponse.json({
      message: "Password reset successfully"
    })
  } catch (error) {
    logger.error(
      "Reset password failed",
      error
    )

    return NextResponse.json(
      {
        error:"Internal server error",
      },
      {
        status: 500,
      }
    )
  }
}
import { connectDB } from "@/DBConfig/dbConfig";
import logger from "@/helpers/logger";
import { sendEmail } from "@/helpers/mailer";
import User from "@/models/userModel";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request:NextRequest) {
  try {
    await connectDB()

    const {email} = await request.json()

    if(!email){
      logger.warn("Forgot password failed: email missing")
      
      return NextResponse.json(
        {
          error: "Email is required",
        },
        {
          status: 400
        }
      )
    }

    const user = await User.findOne({
      email:email.toLowerCase()
    })

    if(!user){
      logger.info("Password reset requested for unknown email",
        {
          email,
        }
      )

      return NextResponse.json({
        message: "If the account exists, a reset email was sent",
      })
    }

    await sendEmail({
      email: user.email,
      emailType: "RESET",
      userId: user._id.toString(),
    })

    logger.info(
      "Password reset requested",
      {
        userId: user._id.toString()
      }
    )

    return NextResponse.json({
      message:"If the account exists, a reset email was sent",
    })
  } catch (error) {
    logger.error(
      "Forgot password failed",
      error
    )

    return NextResponse.json(
      {
        error: "Internal server error"
      },
      {
        status: 500,
      }
    )
  }
}
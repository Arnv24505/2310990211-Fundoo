import {connectDB} from '@/DBConfig/dbConfig'
import User from '@/models/userModel'
import {NextRequest, NextResponse } from 'next/server'
import bcryptjs from 'bcryptjs'
import { sendEmail } from '@/helpers/mailer'
import logger from '@/helpers/logger'


export async function POST(request: NextRequest){
    try {
        await connectDB()

        const reqBody = await request.json()
        const {username, email, password} = reqBody

        logger.debug(
            "Signup request received",
            {
                username,
                email,
            }
        )

        if(!username || !email || !password){
            logger.warn("Signup failed: required fields missing")
            return NextResponse.json(
                {
                    error: "All field are required",
                },
                {
                    status: 400,
                }
            )
        }

        if(password.length<6){
            logger.warn("Signup failed: password too short")

            return NextResponse.json(
                {
                    error: "Password must be at least 6 characters",
                },
                {
                    status: 400
                }
            );
        }

        const existingUser = await User.findOne({
            $or:[
                {
                    email: email.tolowerCase(),
                },
                {
                    username,
                }
            ],
        })

        if(existingUser){
            logger.warn(
                "SignUp failed: user already exists",
                {
                    email,
                    username,
                }
            )

            return NextResponse.json(
                {
                    error:"User already exists",
                },
                {
                    status: 400,
                }
            );

        }

        const salt = await bcryptjs.genSalt(10);
        const hashedPassword = await bcryptjs.hash(password, salt)
    
        const newUser = new User({
            username,
            email: email.tolowerCase(),
            password: hashedPassword
        })
    
        const savedUser = await newUser.save()
    
        //send verification email
        await sendEmail({email, emailType: "VERIFY", userId:savedUser._id.toString()})

        logger.info(
            "User registered successfully",
            {
                UserId: savedUser._id.toString(),
            }
        )

        return NextResponse.json(
            {
                message: "User registered successfully",
                success: true
            },
            {
                status: 201,
            }
        )
    } catch (error: any) {
        logger.error(
            "Signup failed",
            error
        )

        return NextResponse.json({error: error.message},
            {status: 500})
    }    
}


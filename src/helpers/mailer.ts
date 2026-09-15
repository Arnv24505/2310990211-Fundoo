import User from "@/models/userModel";
import nodemailer from "nodemailer";
import crypto from 'crypto'
import logger from '@/helpers/logger'

export const sendEmail = async ({
        email, 
        emailType, 
        userId,
    }:{
        email: string,
        emailType: "VERIFY" | "RESET",
        userId: string
    }) => 
    {
        try {
            const Token = crypto.randomBytes(32).toString("hex")

            if(emailType === "VERIFY"){
                await User.findByIdAndUpdate(userId,
                    {verifyToken: Token, verifyTokenExpiry: Date.now()+3600000}
                )
            }
            else if(emailType==="RESET"){
                await User.findByIdAndUpdate(userId,
                    {forgotPasswordToken: Token, forgotPasswordTokenExpiry: Date.now()+3600000}
                )

            }

            var transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: Number(
                    process.env.SMTP_PORT || 2525
                ),
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
                });

                const path = 
                    emailType === "VERIFY"
                        ? "verify-email"
                        : "reset-password";

                const link = 
                    `${process.env.DOMAIN}/api/users/${path}`+
                    `?token=${Token}`

                const mailOptions = {
                    from: "process.env.EMAIL_FROM",
                    to: email,
                    subject: 
                        emailType==='VERIFY'
                        ?'Verify you email'
                        :'Reset you password',

                    html: `
                        <p>
                            Click
                            <a href="${link}">
                                here
                            </a> 
                            to ${
                                emailType === "VERIFY" 
                                    ? "verify your email" 
                                    :"reset your password"
                            }
                            or copy and paste the link below in your browser.<br>
                        </p>
                        
                        <p>${link}</p>
                        `,
                }
                
                const response = await transporter.sendMail(
                    mailOptions
                )
                
                logger.info("Email ent successfully",{
                    type: emailType,
                    email,
                })

                return response
            } catch (error:any) {
                logger.error(
                    "Email sending failed",
                    error
                )
                throw new Error(error.message)
            }
    }
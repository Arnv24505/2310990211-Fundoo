import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'

const TOKEN_SECRET = process.env.TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

if(!TOKEN_SECRET){
    throw new Error("TOKEN_SECRET is not defined")
}

if(!REFRESH_TOKEN_SECRET){
    throw new Error("REFRESH_TOKEN_SECRET is not defined")
}

export function createAccessToken(userId: string){
    return jwt.sign(
        {
            id: userId
        },
        TOKEN_SECRET!,
        {
            expiresIn: "15m",
        }
    )
}

export function createRefreshToken(userId: string){
    return jwt.sign(
        {
            id: userId
        },
        REFRESH_TOKEN_SECRET!,
        {
            expiresIn: "7d" ,
        }
    )
}

export function verifyAccessToken(token: string){
    return jwt.verify(
        token,
        TOKEN_SECRET!
    )as{
        id:string
    }
}

export function verifyRefreshToken(token: string){
    return jwt.verify(
        token,
        REFRESH_TOKEN_SECRET!
    )as{
        id:string
    }
}

export function getUserIdFromRequest(request: NextRequest){
    const authorization = request.headers.get("authorization");

    const bearerToken =
        authorization?.startsWith("Bearer ")
            ? authorization.slice(7)
            : authorization;

    const token =
        bearerToken ||
        request.cookies.get("accessToken")?.value ||
        request.cookies.get("token")?.value;

    if (!token) {
        throw new Error("Authentication required");
    }

    const decoded = verifyAccessToken(token);

    if (!decoded?.id) {
    throw new Error("Invalid token payload");
  }

    return decoded.id
}
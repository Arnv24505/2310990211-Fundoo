/** @jest-environment node */
// read about this
import jwt from "jsonwebtoken"
import { NextRequest } from "next/server";
import { createAccessToken, getUserIdFromRequest, verifyAccessToken } from "../helpers/auth";

const request = (headers: Record<string, string> = {}) => new NextRequest("http://localhost/api/notes", {headers})

test("should return the user id when the access token is valid", () =>{
    expect(verifyAccessToken(createAccessToken("user-1")).id).toBe("user-1")
})

test("should reject a token signed with a different secret", () =>{
    const forged = jwt.sign({id: "user-1"}, "wrong.secret")
    expect(() => verifyAccessToken(forged)).toThrow()
})

test("should reject an expired token", () =>{
    const expired = jwt.sign({id: "user-1"}, process.env.TOKEN_SECRET!, {expiresIn: -10})
    expect(() => verifyAccessToken(expired)).toThrow()
})

test("should read the user id from the token cookie", () =>{
    const token = createAccessToken("user-1")
    expect(getUserIdFromRequest(request({ cookie: `token=${token}` }))).toBe("user-1")
})

test("should throw when no token is sent", () =>{
    expect(() => getUserIdFromRequest(request())).toThrow("Authentication required")
})
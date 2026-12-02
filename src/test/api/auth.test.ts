/** @jest-environment node */

import { sendEmail } from "@/helpers/mailer";
import { req, silenceLogs } from "../api-helpers";
import { clearDB, startDB, stopDB } from "../db";
import User from "@/models/userModel";
import bcryptjs from "bcryptjs";
import Signup from "@/app/Signup/page";
import { NextRequest } from "next/server";
import { createRefreshToken } from "@/helpers/auth";

jest.mock("@/helpers/mailer", () => ({sendEmail: jest.fn()}))

let login: typeof import("@/app/api/users/login/route")
let signup: typeof import("@/app/api/users/Signup/route")
let logout: typeof import("@/app/api/users/logout/route")

beforeAll(async () => {
    silenceLogs()
    await startDB()
    login= await import("@/app/api/users/login/route")
    signup= await import("@/app/api/users/Signup/route")
    logout= await import("@/app/api/users/logout/route")
})
afterAll(stopDB)
beforeEach(clearDB)

const post = (url:string, body:object) => req(url, {method: "POST", body})

async function seedUser() {
    return User.create({
        username: "alice",
        email: "alice@test.com",
        password: await bcryptjs.hash("secret123", 10)
    })
}

describe("POST /api/users/login", ()=>{
    test("should return 400 when the password is missing",async()=>{
        const res = await login.POST(post("/api/users/login", {email: "alice@test.com"}))
        expect(res.status).toBe(400)
    })

    test("should return 401 when the user does not exist",async()=>{
        const res = await login.POST(post("/api/users/login", {email: "x@test.com", password: "secret123"}))
        expect(res.status).toBe(401)
    })

    test("should return 401 when the password is wrong",async()=>{
        const res = await login.POST(post("/api/users/login", {email: "alice@test.com", password: "secret12"}))
        expect(res.status).toBe(401)
    })

    test("should set httpOnly token and refreshToken cookies when the credentials are right",async()=>{
        await seedUser()
        const res = await login.POST(post("/api/users/login", {email: "alice@test.com", password: "secret123"}))
        expect(res.status).toBe(200)
        expect(res.cookies.get("token")?.httpOnly).toBe(true)
        expect(res.cookies.get("refreshToken")?.httpOnly).toBe(true)
    })
})

describe("POST /api/users/Signup", () => {
    test("should return 400 when the password is shorter than 6 characters",async()=>{
        const res = await signup.POST(post("/api/users/Signup", {username: "alice", email: "alice@test.com", password: "123"}))
        expect(res.status).toBe(400)
    })

    describe("POST /api/users/logout", () => {
        test("should return success and clear auth cookies when no refresh token is present", async() => {
            const request = new NextRequest("http://localhost/api/users/logout", {method: "POST"})
            const res = await logout.POST(request)

            expect(res.status).toBe(200)
            expect(res.cookies.get("token")?.value).toBe("")
            expect(res.cookies.get("refreshToken")?.value).toBe("")
        })

        test("should revoke a valid refresh token and return success", async() => {
            const user = await seedUser()
            const refreshToken = createRefreshToken(user._id.toString())
            user.refreshToken = refreshToken
            await user.save()

            const request = new NextRequest("http://localhost/api/users/logout", {
                method: "POST",
                headers: {cookie: `refreshToken=${refreshToken}`},
            })
            const res = await logout.POST(request)

            expect(res.status).toBe(200)
            expect(res.cookies.get("token")?.value).toBe("")
            expect(res.cookies.get("refreshToken")?.value).toBe("")
            expect((await User.findById(user._id))?.refreshToken).toBeUndefined()
        })
    })

    test("should return 400 when the user already exists",async()=>{
        await seedUser()
        const res = await signup.POST(post("/api/users/Signup", {username: "alice", email: "alice@test.com", password: "secret123"}))
        expect(res.status).toBe(400)
    })

    test("should return 201 and store a hashed password when the signup is valid",async()=>{
        const res = await signup.POST(post("/api/users/Signup", {username: "alice", email: "alice@test.com", password: "secret123"}))
        expect(res.status).toBe(201)
        const saved = await User.findOne({email: "alice@test.com"})
        expect(saved.password).not.toBe("secret123")
    })
})
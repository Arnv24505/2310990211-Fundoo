"use client"

import { api } from "@/lib/api"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

export default function VerifyEmailPage(){
    const [msg, setMsg] = useState("Verifying your email")
    const started = useRef(false)

    useEffect(() => {
        if(started.current) return;
        started.current = true

        const token = new URLSearchParams(window.location.search).get("token")
        api("/users/verify-email", "POST", {token})
        .then(() => setMsg("Email Verified. You can log in now"))
        .catch((e)=>setMsg(e.message))
    }, [])

    return (
        <div className="max-auto mt-20 flex max-w-sm flex-col gap-2 p-4">
            <h1 className="text-xl font-bold">
                Email verification
            </h1>
            <p>{msg}</p>
            <Link href="/login" className="underline">Go to login</Link>
        </div>
    )
}
"use client"

import { api } from "@/lib/api"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage(){
    const router = useRouter()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")

    async function submit(e: React.FormEvent) {
        e.preventDefault()
        try{
            await api("/users/login", "POST", {email, password});
            router.push("/notes")
        }
        catch(err){
            setError((err as Error).message)
        }
    }

    return(
        <form onSubmit={submit} className="mx-auto mt-20 flex max-w-sm flex-col gap-2 p-4">
            <h1 className="text-xl font-bold">Login</h1>
            <input type="email" className="border p-1" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}/>
            <input type="password" className="border p-1" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}/>
            {error && <p className="text-red-600 p-1">{error}</p>}
            <button className="bg-yellow-400 p-1">Login</button>
            <Link href="/Signup">Create account</Link>
            <Link href="/forgot-password">Forgot password?</Link>
        </form>
    )
}
"use client"

import { api } from "@/lib/api"
import Link from "next/link"
import { useState } from "react"

export default function Signup(){
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [msg, setMsg] = useState("")

    async function submit(e:React.FormEvent) {
        e.preventDefault()
        try{
            await api("/users/Signup", "POST", { username, email, password})
            setMsg("Registered! Check your email to verify, then login.")
        }
        catch(err){
            setMsg((err as Error).message)
        }
    }

    return(
        <form onSubmit={submit} className="mx-auto mt-20 flex max-w-sm flex-col gap-2 p-4">
            <h1 className="text-xl font-bold">Sign up</h1>
            <input type="text" className="border p-1" placeholder="Username" value={username} onChange = {(e) => setUsername(e.target.value)} />
            <input type="email" className="border p-1" placeholder="Email" value={email} onChange = {(e) => setEmail(e.target.value)} />
            <input type="password" className="border p-1" placeholder="Password (min 6)" value={password} onChange = {(e) => setPassword(e.target.value)} />
            {msg && <p>{msg}</p>}
            <button className="bg-yellow-400 p-1">SignUp</button>
            <Link href="/login">Back to login</Link>
        </form>
    )
}
"use client"

import { api } from "@/lib/api"
import { useState } from "react"


export default function ForgotPassPage(){
    const [email, setEmail] = useState("")
    const [msg, setMsg] = useState("")

    async function submit(e:React.FormEvent) {
        e.preventDefault()
        try{
            await api("/users/forgot-password", "POST", {email})
            setMsg("If email exists a reset email has been sent")
        }
        catch(err){
            setMsg((err as Error).message)
        }
    }

    return(
        <form onSubmit={submit} className="max-auto mt-20 flex max-w-sm flex-col gap-2 p-4">
            <h1 className="text-xl font-bold">Forgot</h1>
            <input type="Email" className="border p-1" placeholder="Email" value={email} onChange={(e) => e.target.value}/>
            {msg && <p>{msg}</p>}
            <button className="bg-yellow-400 p-1">Send reset link</button>
        </form>
    )
}
"use client"

import { api } from "@/lib/api"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function ResetPasswordPage(){
    const router = useRouter()
    const [newPass, setNewPass] = useState("")
    const [error, setError] = useState("")

    async function submit(e:React.FormEvent) {
        e.preventDefault()
        const token = new URLSearchParams(window.location.search).get("token")
        try{
            await api("/users/reset-password", "POST", { token, newPass});
            router.push("/login")
        }
        catch(err){
            setError((err as Error).message)
        }
    }

    return(
        <form onSubmit={submit} className="mx-auto mt-20 flex max-w-sm flex-col gap-2 p-4">
            <h1 className="text-xl font-bold">Reset password</h1>
            <input type="password" className="border p-1" placeholder="New Password" value={newPass} onChange={(e) => setNewPass(e.target.value)}/>
            {error && <p className="text-red-600">{error}</p>}
            <button className="bg-yellow-400">Reset</button>
        </form>
    )
}
"use client"

import { api } from "@/lib/api"
import Link from "next/link"
import { useState } from "react"
import { toast } from "react-toastify"

export default function Signup(){
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    async function submit(e:React.FormEvent) {
        e.preventDefault()
        try{
            await api("/users/Signup", "POST", { username, email, password})
            toast.success("Registered! Check your email to verify, then login.")
        }
        catch(err){
            toast.error((err as Error).message)
        }
    }

    return(
        <main className="flex min-h-screen items-center justify-center px-5 py-12">
            <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-line bg-white p-7 shadow-[0_24px_70px_-38px_rgba(27,39,51,0.3)] sm:p-10">
                <Link href="/login" className="mb-9 inline-flex items-center gap-3" aria-label="Fundoo home">
                    <span className="grid size-11 place-items-center rounded-2xl bg-accent text-slate-900">
                        <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
                            <path d="M7 4.5h10a2 2 0 0 1 2 2v12a1 1 0 0 1-1.6.8L12 15.5l-5.4 3.8A1 1 0 0 1 5 18.5v-12a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                            <path d="M9 8h6M9 11h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        </svg>
                    </span>
                    <span className="text-xl font-bold tracking-tight text-slate-800">fundoo<span className="text-amber-500">.</span></span>
                </Link>
                <p className="mb-2 text-sm font-semibold text-amber-700">Make room for good ideas</p>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Create your account</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">A calm, organized home for everything on your mind.</p>
                <div className="mt-8 space-y-4">
                    <label className="block text-sm font-semibold text-slate-700">
                        Your name
                        <input type="text" required autoComplete="username" className="mt-2 w-full rounded-xl border border-line bg-[#fbfbf9] px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-100" placeholder="Username" value={username} onChange = {(e) => setUsername(e.target.value)} />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                        Email address
                        <input type="email" required autoComplete="email" className="mt-2 w-full rounded-xl border border-line bg-[#fbfbf9] px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-100" placeholder="Email" value={email} onChange = {(e) => setEmail(e.target.value)} />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                        Password
                        <input type="password" required minLength={6} autoComplete="new-password" className="mt-2 w-full rounded-xl border border-line bg-[#fbfbf9] px-4 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-100" placeholder="Password (min 6)" value={password} onChange = {(e) => setPassword(e.target.value)} />
                    </label>
                </div>
                <button className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700">Create account</button>
                <p className="mt-7 text-center text-sm text-slate-500">
                    Already have an account? <Link href="/login" className="font-bold text-slate-800 underline decoration-amber-400 decoration-2 underline-offset-4 hover:text-amber-700">Back to login</Link>
                </p>
            </form>
        </main>
    )
}
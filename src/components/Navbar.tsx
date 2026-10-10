"use client"

import { api } from "@/lib/api";
import { useRouter } from "next/navigation"

export default function NavBar(){
    const router = useRouter();

    async function logout() {
        await api("/users/logout", "POST")
        router.push("/login")
    }

    return (
        <nav className="flex justify-between bg-yellow-400 p-3">
            <b>FundooNotes</b>
            <button onClick={logout}>Logout</button>
        </nav>
    )
}
"use client"

import { api } from "@/lib/api"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function ProtectedRoutes({ children }: { children: React.ReactNode }){
    const router = useRouter()
    const [ok, setOk] = useState(false)
    
    useEffect(() => {
        api("/users/me", "POST")
        .then(() => setOk(true))
        .catch(() => router.replace("/login"))
    }, [router])
    
    return ok?<>{children}</> : <p className="p-4">Loading...</p>
}


"use client"

import { toast } from "react-toastify";
import { api } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

type UserProfile = {
    username: string
    email: string
}

export default function NavBar(){
    const router = useRouter();
    const [profile, setProfile] = useState<UserProfile>()

    useEffect(() => {
        let isCurrent = true

        const loadProfile = async () => {
            try {
                const response: {data: UserProfile} = await api("/users/me", "POST")
                if (isCurrent) setProfile(response.data)
            } catch (error) {
                if (isCurrent) toast.error((error as Error).message)
            }
        }

        void loadProfile()
        return () => {
            isCurrent = false
        }
    }, [])

    async function logout() {
        try {
            await api("/users/logout", "POST")
            router.push("/login")
        } catch (error) {
            toast.error((error as Error).message)
        }
    }

    return (
        <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur-xl">
            <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
                <Link href="/notes" className="flex items-center gap-3" aria-label="Fundoo Notes home">
                    <span className="grid size-10 place-items-center rounded-2xl bg-accent text-foreground shadow-sm">
                        <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
                            <path d="M7 4.5h10a2 2 0 0 1 2 2v12a1 1 0 0 1-1.6.8L12 15.5l-5.4 3.8A1 1 0 0 1 5 18.5v-12a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                            <path d="M9 8h6M9 11h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        </svg>
                    </span>
                    <span className="text-[19px] font-bold tracking-tight text-slate-800">fundoo<span className="text-amber-500">.</span></span>
                </Link>
                <div className="flex items-center gap-3">
                    <div className="flex min-w-0 items-center gap-2" title={profile ? `${profile.username} · ${profile.email}` : "Loading profile"}>
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-amber-100 text-sm font-bold text-amber-800">
                            {profile?.username.charAt(0).toUpperCase() ?? "?"}
                        </span>
                        <div className="max-[360px]:hidden min-w-0 max-w-20">
                            <p className="truncate text-xs font-semibold text-slate-800">{profile?.username ?? "Loading profile"}</p>
                            <p className="truncate text-[11px] text-slate-500">{profile?.email ?? ""}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={logout}
                        className="shrink-0 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 sm:px-4"
                    >
                        Log out
                    </button>
                </div>
            </nav>
        </header>
    )
}
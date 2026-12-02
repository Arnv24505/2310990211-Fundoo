"use client"

import { toast } from "react-toastify";
import { api } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation"

export default function NavBar(){
    const router = useRouter();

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
                    <span className="hidden text-sm text-slate-500 sm:block">A little space for your thoughts</span>
                    <span className="hidden h-6 w-px bg-line sm:block" />
                    <button
                        type="button"
                        onClick={logout}
                        className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                    >
                        Log out
                    </button>
                </div>
            </nav>
        </header>
    )
}
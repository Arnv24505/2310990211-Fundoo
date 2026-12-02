"use client"

import NavBar from "@/components/Navbar"
import NoteCard from "@/components/NoteCard"
import NoteForm from "@/components/NoteForm"
import ProtectedRoute from "@/components/ProtectedRoute"
import { api, Note } from "@/lib/api"
import { useCallback, useEffect, useState } from "react"

type Tab = "notes" | "archive" | "trash"

export default function NotesPage(){
    const [notes, setNotes] = useState<Note[]>([])
    const [tab, setTab] = useState<Tab>("notes")
    const [search, setSearch] = useState("")
    const [editing, setEditing] = useState<Note>()
    const [query, setQuery] = useState("")
    
    
    useEffect(() => {
        const t = setTimeout(() => setQuery(search),400)
        return () => clearTimeout(t)
    }, [search])
    
    const shown = notes.filter((n) => 
        tab === "trash" ? n.isTrashed
        : tab === "archive" ? n.isArchived && !n.isTrashed
        : !n.isArchived && !n.isTrashed
    )
    const tabCounts: Record<Tab, number> = {
        notes: notes.filter((n) => !n.isArchived && !n.isTrashed).length,
        archive: notes.filter((n) => n.isArchived && !n.isTrashed).length,
        trash: notes.filter((n) => n.isTrashed).length,
    }

    const fetchNotes = useCallback(async (): Promise<Note[]> => {
        const res = await api(`/notes?search=${encodeURIComponent(query)}`)
        return res.data
    }, [query])

    const load = useCallback(async () => {
        try {
            setNotes(await fetchNotes())
        } catch(e) {
            console.log(e)
        }
    }, [fetchNotes])

    useEffect(() => {
        let isCurrent = true

        const refreshNotes = async () => {
            try {
                const nextNotes = await fetchNotes()
                if (isCurrent) setNotes(nextNotes)
            } catch(e) {
                console.log(e)
            }
        }

        void refreshNotes()
        return () => {
            isCurrent = false
        }
    }, [fetchNotes])

    return(
        <ProtectedRoute>
            <NavBar/>
            <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-9 sm:px-8 sm:py-12">
                <section className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div>
                        <p className="mb-2 text-sm font-semibold text-amber-700">A clear mind starts here</p>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Your notes</h1>
                        <p className="mt-2 text-sm text-slate-500">Collect ideas, make plans, and keep the important things close.</p>
                    </div>
                    <label className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-sm transition focus-within:border-amber-300 focus-within:ring-4 focus-within:ring-amber-100 md:max-w-sm">
                        <svg viewBox="0 0 24 24" fill="none" className="size-5 shrink-0 text-slate-400" aria-hidden="true">
                            <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
                            <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        </svg>
                        <input
                            className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                            aria-label="Search notes"
                            placeholder="Search your notes"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        {search && <button type="button" onClick={() => setSearch("")} className="text-xs font-semibold text-slate-400 hover:text-slate-700">Clear</button>}
                    </label>
                </section>

                {
                    editing?(
                        <NoteForm key={editing._id} note={editing} onDone = {() => {setEditing(undefined); load()}}/>
                    ) : (
                        tab === "notes" && <NoteForm onDone={load} />
                    )
                }

                <section aria-label="Note collections">
                    <div className="mb-5 flex flex-col justify-between gap-4 border-b border-line sm:flex-row sm:items-center">
                        <div className="flex items-center gap-1 overflow-x-auto">
                    {(["notes", "archive", "trash"] as Tab[]).map((t)=>(
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            aria-pressed={tab === t}
                            className={`-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold capitalize transition ${
                                tab === t
                                    ? "border-amber-400 text-slate-900"
                                    : "border-transparent text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            {t === "notes" ? "All notes" : t}
                            <span className={`rounded-full px-2 py-0.5 text-xs ${tab === t ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-500"}`}>
                                {tabCounts[t]}
                            </span>
                        </button>

                    ))} 
                        </div>
                        <p className="pb-3 text-xs font-medium text-slate-400 sm:pb-0">
                            {shown.length} {shown.length === 1 ? "note" : "notes"}
                        </p>
                    </div>

                    {shown.length > 0 ? (
                        <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {shown.map((n) => (
                                <NoteCard key={n._id} note={n} onChange={load} onEdit={setEditing} />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-14 text-center">
                            <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-600">
                                <svg viewBox="0 0 24 24" fill="none" className="size-7" aria-hidden="true">
                                    <path d="M7 4.5h10a2 2 0 0 1 2 2v12a1 1 0 0 1-1.6.8L12 15.5l-5.4 3.8A1 1 0 0 1 5 18.5v-12a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                                </svg>
                            </span>
                            <h2 className="text-base font-bold text-slate-800">
                                {search ? "No notes match your search" : tab === "trash" ? "Your trash is empty" : tab === "archive" ? "Nothing archived yet" : "A fresh page"}
                            </h2>
                            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                {search
                                    ? "Try another keyword or clear your search to see all your notes."
                                    : tab === "trash"
                                        ? "Notes you move to trash will show up here."
                                        : tab === "archive"
                                            ? "Archive notes you want to keep but don't need right now."
                                            : "Write down your first idea above. You can always find it here."}
                            </p>
                        </div>
                    )}
                </section>
            </main>
        </ProtectedRoute>
    )
}
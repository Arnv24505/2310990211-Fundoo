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

  const load = useCallback(async () => {
        try {
            const res = await api(`/notes?search=${encodeURIComponent(query)}`);
            setNotes(res.data);
        } catch(e) {
            console.log(e);
            
        }
    }, [query]);

    useEffect(() => {
        load()
    }, [load])

    return(
        <ProtectedRoute>
            <NavBar/>
            <main className="mx-auto max-w-3xl p-4">
                {
                    editing?(
                        <NoteForm key={editing._id} note={editing} onDone = {() => {setEditing(undefined); load()}}/>
                    ) : (
                        tab === "notes" && <NoteForm onDone={load} />
                    )
                }

                <div className="mb-4 flex gap-3">
                    {(["notes", "archive", "trash"] as Tab[]).map((t)=>(
                        <button key={t} onClick={() => setTab(t)} className={tab === t ? "font-bold underline":""}>
                            {t}
                        </button>

                    ))} 
                    
                    <input className="ml-auto border p-1" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)}/>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    {shown.map((n) => (
                        <NoteCard key={n._id} note={n} onChange={load} onEdit={setEditing} />
                    ))}
                </div>
            </main>
        </ProtectedRoute>
    )
}
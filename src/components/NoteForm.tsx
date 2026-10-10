"use client"

import { api, Note } from "@/lib/api";
import { useState } from "react";

export default function NoteForm({note, onDone}: {note?: Note, onDone: () => void}){
    const [Title, setTitle] = useState(note?.title??"")
    const [content, setContent] = useState(note?.content??"")
    const [labels, setlabels] = useState(note? note.labels.flat().join(","):"")
    const [error, setError] = useState("")
    
    async function submit(e: React.FormEvent) {
        e.preventDefault()
        const body = {
            title: Title,
            content,
            labels: labels.split(",").map((l) => l.trim()).filter(Boolean)
        }
    
        try{
            if(note) await api(`/notes/${note._id}`, "PUT", body)
            else await api("/notes", "POST", body)
            setTitle("")
            setContent("")
            setlabels("")
            setError("")
            onDone()
        }
        catch(err){
            setError((err as Error).message)
        }
    }
    
    return (
        <form onSubmit={submit} className="mb-4 flex flex-col gap-2 rounded border p-3">
            <input className="border p-1" placeholder="Title" value={Title} onChange={(e)=> setTitle(e.target.value)}/>
            <textarea className="border p-1" placeholder="Take a note..." value={content} onChange={(e) => setContent(e.target.value)}></textarea>
            <input className="border p-1" placeholder="Labels(comma separated)" value={labels} onChange={(e)=> setlabels(e.target.value)}/>
            {error && <p className="text-red-600">{error}</p>}
            <button className="bg-yellow-400 p-1">{note? "Update":"Add note"}</button>
        </form>
    )
}

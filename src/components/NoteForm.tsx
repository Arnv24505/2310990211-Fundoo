"use client"

import { api, Note } from "@/lib/api";
import { useState } from "react";

export default function NoteForm({note, onDone}: {note?: Note, onDone: () => void}){
    const [title, setTitle] = useState(note?.title??"")
    const [content, setContent] = useState(note?.content??"")
    const [labels, setlabels] = useState(note? note.labels.flat().join(","):"")
    const [error, setError] = useState("")
    
    async function submit(e: React.FormEvent) {
        e.preventDefault()
        const body = {
            title,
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
        <form onSubmit={submit} className="mb-10 rounded-3xl border border-line bg-white p-5 shadow-[0_14px_40px_-30px_rgba(27,39,51,0.28)] sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                    <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-amber-600">{note ? "Refine your thought" : "Quick capture"}</p>
                    <h2 className="text-xl font-bold tracking-tight text-slate-800">{note ? "Edit this note" : "What’s on your mind?"}</h2>
                </div>
                <span className="hidden rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 sm:inline-flex">Your ideas, all in one place</span>
            </div>
            <div className="space-y-3">
                <input
                    className="w-full rounded-xl border border-line bg-[#fbfbf9] px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-100"
                    placeholder="Title"
                    aria-label="Title"
                    value={title}
                    onChange={(e)=> setTitle(e.target.value)}
                />
                <textarea
                    className="min-h-32 w-full resize-y rounded-xl border border-line bg-[#fbfbf9] px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-100"
                    placeholder="Take a note..."
                    aria-label="Take a note..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                />
                <input
                    className="w-full rounded-xl border border-line bg-[#fbfbf9] px-4 py-3 text-sm text-slate-600 outline-none transition placeholder:text-slate-400 focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-100"
                    placeholder="Labels(comma separated)"
                    aria-label="Labels (comma separated)"
                    value={labels}
                    onChange={(e)=> setlabels(e.target.value)}
                />
            </div>
            {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
            <div className="mt-5 flex justify-end gap-3">
                {note && (
                    <button type="button" onClick={onDone} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800">
                        Cancel
                    </button>
                )}
                <button type="submit" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 focus-visible:outline-slate-500">
                    {note ? "Save changes" : "Add note"}
                </button>
            </div>
        </form>
    )
}

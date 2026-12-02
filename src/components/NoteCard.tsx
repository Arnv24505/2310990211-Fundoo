"use client"

import { useState, type FormEvent } from "react"
import { api, Note } from "@/lib/api"
import { toast } from "react-toastify"

export default function NoteCard({
    note,
    onChange,
    onEdit
}:{
    note: Note
    onChange: () => Promise<void>
    onEdit: (n:Note) => void
}) {
    const [showCollaboratorForm, setShowCollaboratorForm] = useState(false)
    const [collaboratorEmail, setCollaboratorEmail] = useState("")

    async function act(action: string, message: string, extra={}){
        try{
            await api(`/notes/${note._id}`, "PATCH", {action, ...extra})
            toast.success(message)
            onChange()
            return true
        }
        catch(e) {
            toast.error((e as Error).message)
            return false
        }
    }

    async function remove() {
        if(!confirm("Delete forever?")) return;
        try{
            await api(`/notes/${note._id}`, "DELETE")
            onChange()
        }
        catch(e) {
            alert((e as Error).message)
        }
    }

    async function addCollaborator(event: FormEvent<HTMLFormElement>){
        event.preventDefault()
        const email = collaboratorEmail.trim()
        if(!email) return

        const added = await act("add-collaborator", "collaborator added", {collaboratorEmail: email})
        if(added){
            setCollaboratorEmail("")
            setShowCollaboratorForm(false)
        }
    }

    return (
        <article className="group flex min-h-52 min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-[0_8px_28px_-24px_rgba(27,39,51,0.3)] transition duration-200 hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-[0_18px_38px_-26px_rgba(27,39,51,0.34)]">
            <div className="mb-4 flex items-start justify-between gap-3">
                <h3 className="min-w-0 [overflow-wrap:anywhere] text-base font-bold leading-6 text-slate-800">{note.title || "Untitled note"}</h3>
                <span className="mt-1 size-2 shrink-0 rounded-full bg-amber-400 ring-4 ring-amber-50" aria-hidden="true" />
            </div>
            <p className="mb-5 min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-6 text-slate-600">{note.content || "No details added yet."}</p>
            {note.labels.flat().length > 0 && (
                <ul className="mb-4 flex min-w-0 flex-wrap gap-2" aria-label="Labels">
                    {note.labels.flat().map((label, index) => (
                        <li key={`${label}-${index}`} className="max-w-full rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 [overflow-wrap:anywhere]">
                            {label}
                        </li>
                    ))}
                </ul>
            )}

            <div className="flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500">
                { note.isTrashed?(
                    <>
                        <button className="rounded-lg px-2.5 py-2 transition hover:bg-emerald-50 hover:text-emerald-700" onClick={() => act("restore", "Note restored")}>Restore</button>
                        <button className="rounded-lg px-2.5 py-2 transition hover:bg-rose-50 hover:text-rose-700" onClick={remove}>Delete forever</button>
                    </>
                ):(
                    <>
                        <button className="rounded-lg px-2.5 py-2 transition hover:bg-slate-100 hover:text-slate-900" onClick={() => onEdit(note)}>Edit</button>
                        <button className="rounded-lg px-2.5 py-2 transition hover:bg-amber-50 hover:text-amber-800" onClick={() => act(note.isArchived ? "unarchive": "archive", note.isArchived ? "Note unarchived": "Note archived")}>
                            {note.isArchived ? "Unarchive":"Archive"}
                        </button>
                        <button className="rounded-lg px-2.5 py-2 transition hover:bg-rose-50 hover:text-rose-700" onClick={() => act("trash", "Moved to trash")}>Trash</button>
                        <button className="ml-auto rounded-lg px-2.5 py-2 transition hover:bg-indigo-50 hover:text-indigo-700" type="button" onClick={() => setShowCollaboratorForm(true)}>Collaborate</button>
                        {showCollaboratorForm && (
                            <form onSubmit={addCollaborator} className="mt-2 flex w-full flex-wrap gap-2 rounded-xl bg-slate-50 p-3">
                                <label className="sr-only" htmlFor={`collaborator-email-${note._id}`}>
                                    Collaborator email
                                </label>
                                <input
                                    id={`collaborator-email-${note._id}`}
                                    type="email"
                                    required
                                    value={collaboratorEmail}
                                    onChange={(event) => setCollaboratorEmail(event.target.value)}
                                    placeholder="Collaborator email"
                                    className="min-w-0 flex-1 rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-amber-300 focus:ring-4 focus:ring-amber-100"
                                />
                                <button className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700" type="submit">Add collaborator</button>
                                <button className="rounded-lg px-2.5 py-2 text-xs transition hover:bg-white" type="button" onClick={() => setShowCollaboratorForm(false)}>
                                    Cancel
                                </button>
                            </form>
                        )}
                    </>
                )}
            </div>
        </article>
    )
}

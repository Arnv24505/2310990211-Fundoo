"use client"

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
    async function act(action: string, message: string, extra={}){
        try{
            await api(`/notes/${note._id}`, "PATCH", {action, ...extra})
            toast.success(message)
            onChange()
        }
        catch(e) {
            toast.error((e as Error).message)
        }
    }

    async function remove() {
        if(!confirm("Delete forever?")) return;
        try{
            await api('/notes/${note._id}', "DELETE")
            onChange()
        }
        catch(e) {
            alert((e as Error).message)
        }
    }

    function addCollaborator(){
        const email = prompt("Collaborator's email")
        if(email) act("add-collaborator", "collaborator added", {addCollaborator: email})
    }

    return (
        <div className="rounded border p-3">
            <h3 className="font-bold">{note.title}</h3>
            <p>{note.content}</p>
            <p className="text-sm text-small-gray-500">{note.labels.flat().join(",")}</p>

            <div className="mt-2 flex flex-wrap gap-2 text-sm">
                { note.isTrashed?(
                    <>
                        <button onClick={() => act("restore", "Note restored")}>Restore</button>
                        <button onClick={remove}>Delete forever</button>
                    </>
                ):(
                    <>
                        <button onClick={() => onEdit(note)}>Edit</button>
                        <button onClick={() => act(note.isArchived ? "unarchive": "archive", note.isArchived ? "Note unarchived": "Note archived")}>
                            {note.isArchived ? "Unarchive":"Archive"}
                        </button>
                        <button onClick={() => act("trash", "Moved to trash")}>Trash</button>
                        <button onClick={addCollaborator}>Collaborate</button>
                    </>
                )}
            </div>
        </div>
    )
}

/** @jest-environment node */

import { createAccessToken } from "@/helpers/auth"
import Note from "@/models/noteModel"
import User from "@/models/userModel"
import { NextRequest } from "next/server"
import { ctx, silenceLogs } from "../api-helpers"
import { clearDB, startDB, stopDB } from "../db"

let notes: typeof import("@/app/api/notes/[id]/route")

beforeAll(async () => {
    silenceLogs()
    await startDB()
    notes = await import("@/app/api/notes/[id]/route")
})

afterAll(stopDB)
beforeEach(clearDB)

async function createUser(username: string) {
    return User.create({
        username,
        email: `${username}@test.com`,
        password: "hashed-password",
    })
}

function putRequest(noteId: string, userId: string, body: object) {
    return new NextRequest(`http://localhost/api/notes/${noteId}`, {
        method: "PUT",
        headers: {
            "content-type": "application/json",
            cookie: `token=${createAccessToken(userId)}`,
        },
        body: JSON.stringify(body),
    })
}

describe("PUT /api/notes/[id]", () => {
    test("allows a collaborator to save changes to a shared note", async () => {
        const owner = await createUser("owner")
        const collaborator = await createUser("collaborator")
        const note = await Note.create({
            title: "Original title",
            content: "Original content",
            userId: owner._id,
            collaborators: [collaborator._id],
            labels: [],
        })

        const response = await notes.PUT(
            putRequest(note._id.toString(), collaborator._id.toString(), {
                title: "Updated title",
                content: "Updated content",
                labels: ["shared"],
            }),
            ctx(note._id.toString())
        )

        expect(response.status).toBe(200)
        const savedNote = await Note.findById(note._id)
        expect(savedNote?.title).toBe("Updated title")
        expect(savedNote?.content).toBe("Updated content")
        expect(savedNote?.labels).toEqual([["shared"]])
    })

    test("does not allow a non-collaborator to update the note", async () => {
        const owner = await createUser("owner")
        const otherUser = await createUser("other")
        const note = await Note.create({
            title: "Original title",
            content: "Original content",
            userId: owner._id,
            labels: [],
        })

        const response = await notes.PUT(
            putRequest(note._id.toString(), otherUser._id.toString(), {
                title: "Unauthorized title",
            }),
            ctx(note._id.toString())
        )

        expect(response.status).toBe(404)
        expect((await Note.findById(note._id))?.title).toBe("Original title")
    })
})

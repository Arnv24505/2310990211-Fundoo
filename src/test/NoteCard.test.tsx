import {render, screen} from "@testing-library/react"
import { api } from "@/lib/api"
import {axe, toHaveNoViolations} from "jest-axe"
import NoteCard from "@/components/NoteCard"
import { makeNote } from "./factories"
import userEvent from "@testing-library/user-event"

expect.extend(toHaveNoViolations)

jest.mock("@/lib/api", () => ({api: jest.fn()}))
jest.mock("react-toastify", () => ({toast: {success: jest.fn(), error:jest.fn()}}))

const mockApi = jest.mocked(api)
const button = (name:string) => screen.getByRole("button", {name})

function setup(overrides = {}){
    const onChange = jest.fn()
    const view = render(<NoteCard note={makeNote(overrides)} onChange={onChange} onEdit={jest.fn()}/>)
    return {onChange, ...view}
} // look into it

beforeEach(() => mockApi.mockReset().mockResolvedValue({})) // look into it

test("should show Edit, Archive, Trash and Collaborate when the note is normal", () => {
    setup();
    ["Edit", "Archive", "Trash", "Collaborate"].forEach((name) => expect(button(name)).toBeInTheDocument());
})

test("should show only Restore and Delete forever when the note is trashed", () => {
    setup({isTrashed:true});
    expect(button("Restore")).toBeInTheDocument();
    expect(button("Delete forever")).toBeInTheDocument();
    expect(screen.queryByRole("button", {name: "Archive"})).not.toBeInTheDocument();
})

test("should send the trash action and refresh when Trash is clicked", async() => {
    const {onChange} = setup();
    await userEvent.click(button("Trash"))
    expect(mockApi).toHaveBeenCalledWith("/notes/1", "PATCH", {action: "trash"});
    expect(onChange).toHaveBeenCalled();
})

test("should send collaboratorEmail when Collaborate is used", async() => {
    setup()
    await userEvent.click(button("Collaborate"))
    await userEvent.type(screen.getByRole("textbox", {name: "Collaborator email"}), "friend@example.com")
    await userEvent.click(button("Add collaborator"))
    expect(mockApi).toHaveBeenCalledWith("/notes/1", "PATCH",{
        action: "add-collaborator",
        collaboratorEmail: "friend@example.com"
    })
})

test("should call the real note URL when deleting forever", async() => {
    jest.spyOn(window, "confirm").mockReturnValue(true)
    setup({isTrashed: true})
    await userEvent.click(button("Delete forever"))
    expect(mockApi).toHaveBeenCalledWith("/notes/1", "DELETE")
})

test("should have no accessibility violations", async() => {
    const {container} = setup()
    expect(await axe(container)).toHaveNoViolations()
})
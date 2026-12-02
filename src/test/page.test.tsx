import userEvent from "@testing-library/user-event"
import {render, screen} from "@testing-library/react"
import { api } from "@/lib/api"
import LoginPage from "@/app/login/page"
import { toast } from "react-toastify"

jest.mock("next/navigation", () => ({
    useRouter: () => ({
        push: jest.fn()
    })
}))
jest.mock("@/lib/api", () => ({api: jest.fn()}))
jest.mock("react-toastify", () => ({toast: {success: jest.fn(), error: jest.fn()}}))

async function fillAndSubmit(){
    await userEvent.type(screen.getByRole("textbox"), "alice@test.com")
    await userEvent.type(screen.getByPlaceholderText("Password"), "secret123")
    await userEvent.click(screen.getByRole("button", {name: "Login"}))
}

beforeEach(() => jest.clearAllMocks())

test("should show the server's error when login fails", async()=>{
    jest.mocked(api).mockRejectedValue(new Error("Invalid credentials"))
    render(<LoginPage />)
    await fillAndSubmit()
    expect(toast.error).toHaveBeenCalledWith("Invalid credentials")
})

test("should send the typed email and password when the form is submitted", async()=>{
    jest.mocked(api).mockResolvedValue({success: true})
    render(<LoginPage />)
    await fillAndSubmit()
    expect(api).toHaveBeenCalledWith("/users/login", "POST", {
        email: "alice@test.com",
        password: "secret123"
    })
    expect(toast.success).toHaveBeenCalled()
})
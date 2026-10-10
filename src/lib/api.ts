export type Note = {
    _id: string
    title: string
    content: string
    labels: (string|string[])[]
    isArchived: boolean
    isTrashed: boolean
    collaborators: string[]
}

export async function api(path: string, method = "GET", body?:unknown){
    const send = () => 
        fetch("/api" + path, {
            method,
            headers: {"Content-Type": "application/json"},
            body: body?JSON.stringify(body):undefined
        })

        let res = await send()

        if(res.status === 401 && path !== "/users/login"){
            const r = await fetch("/api/users/refresh", {method: "POST"})
            if(r.ok) res = await send()
        }

        const data = await res.json().catch(() => ({}))
            if (!res.ok) {
            const message =
                typeof data === "object" &&
                data !== null &&
                "error" in data &&
                typeof data.error === "string"
                ? data.error
                : "Something went wrong";

                throw new Error(message);
            }        
        return data
}
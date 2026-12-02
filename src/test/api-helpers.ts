import { NextRequest } from "next/server";

export function req(
    url: string,
    options: {method?:string, token?:string, body?:object} = {}
){
    return new NextRequest(`http://localhost/${url}`,{
        method: options.method??"GET",
        headers:{
            "content-type": "Application/json",
            ...(options.token?{cookie: `token = ${options.token}`}:{})
        },
        body: options.body? JSON.stringify(options.body):undefined
    })
}

export const ctx = (id:string) => ({params: Promise.resolve({id})}) // look into this

export function silenceLogs(){
    for(const method of ["log", "warn", "error", "debug"] as const){
        jest.spyOn(console, method).mockImplementation(() => {})
    }
}
import { NextRequest } from "next/server";
import { getUserIdFromRequest } from "./auth";

export const getdatafromtoken = (request: NextRequest) => {
    return getUserIdFromRequest(request)
}
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Home() {
  const cookieStore = await cookies();
  const loggedIn =
    cookieStore.has("token") || cookieStore.has("refreshToken");

  redirect(loggedIn ? "/notes" : "/login");
}
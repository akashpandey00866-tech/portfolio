import { frontendAddress } from "@/config/local";
import "server-only";
import { cookies, headers } from "next/headers";
import { api } from "./api";
import { localEnabled } from "./local-enabled";
export { localEnabled };
const cookieName = "nx-local";
export async function signedIn() {
  if (!(await localEnabled()) || !(await cookies()).has(cookieName))
    return false;
  return api<boolean>("/session");
}
export async function signInLocal(form: FormData) {
  if (
    !(await localEnabled()) ||
    (await headers()).get("origin") !== "http://" + frontendAddress
  )
    return false;
  const token = await api<string | false>("/login", form);
  if (!token) return false;
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    sameSite: "strict",
    path: "/admin",
    maxAge: 3600,
  });
  return true;
}
export async function endLocal() {
  if (await signedIn()) await api("/logout", new FormData());
  (await cookies()).set(cookieName, "", { path: "/admin", maxAge: 0 });
}

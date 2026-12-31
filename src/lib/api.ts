import { apiAddress, localApi } from "@/config/local";
import "server-only";
import { cookies } from "next/headers";
import { localEnabled } from "./local-enabled";
export async function request(path: string, form?: FormData) {
  if (!(await localEnabled())) throw Error("Local mode is disabled");
  const token = (await cookies()).get("nx-local")?.value;
  try {
    return await fetch("http://" + apiAddress + path, {
      method: form ? "POST" : "GET",
      body: form,
      cache: "no-store",
      redirect: "error",
      headers: {
        "x-nexora": "frontend",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      signal: AbortSignal.timeout(localApi.timeoutMs),
    });
  } catch (cause) {
    throw new Error(
      cause instanceof Error && cause.name === "TimeoutError"
        ? "The local API timed out."
        : "The local API is unavailable.",
      { cause },
    );
  }
}
export async function api<T>(path: string, form?: FormData): Promise<T> {
  const res = await request(path, form);
  if (!res.ok) throw Error("Local API request failed: " + res.status);
  return res.json();
}

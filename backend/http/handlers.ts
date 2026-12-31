import {
  changeLocalPassword,
  signInLocal,
  signedIn,
  endLocal,
} from "../account.ts";
import { localProjects, updateLocal } from "../projects.ts";
import { localContent, saveContent } from "../content.ts";
import { keys } from "../../src/lib/local-sections.ts";
import { receiveLocal, inbox } from "../inbox.ts";
import { inquiry } from "../../src/lib/validation.ts";
import { soundtrack, changeTrack } from "../ambience.ts";
import { readMoons, saveMoons } from "../moons.ts";

import { json, missing } from "./responses.ts";
async function visibleProjects(admin: boolean) {
  const projects = await localProjects();
  return admin ? projects : projects.filter((p) => !p.hidden);
}
async function contentFor(token?: string) {
  const admin = await signedIn(token);
  const content = await localContent(await visibleProjects(admin));
  if (!admin)
    for (const k of keys)
      content[k] = content[k].filter((row) => row.state === "published");
  return json(content);
}
async function updateContent(body: FormData) {
  const key = keys.find((k) => k === body.get("section"));
  if (!key) return missing();
  return json(
    await saveContent(key, String(body.get("id")), body, await localProjects()),
  );
}

type Endpoint = {
  access: "public" | "admin";
  run: (body: FormData, token?: string) => Promise<Response>;
};
export const endpoints = new Map<string, Endpoint>([
  [
    "GET /session",
    { access: "public", run: async (_, token) => json(await signedIn(token)) },
  ],
  [
    "GET /projects",
    {
      access: "public",
      run: async (_, token) => {
        return json(await visibleProjects(await signedIn(token)));
      },
    },
  ],
  ["GET /content", { access: "public", run: (_, token) => contentFor(token) }],
  [
    "GET /moons",
    { access: "public", run: async () => json(await readMoons()) },
  ],
  [
    "GET /track",
    { access: "public", run: async () => json(await soundtrack()) },
  ],
  ["GET /inbox", { access: "admin", run: async () => json(await inbox()) }],
  [
    "POST /login",
    { access: "public", run: async (body) => json(await signInLocal(body)) },
  ],
  [
    "POST /inquiry",
    {
      access: "public",
      run: async (body) =>
        json(await receiveLocal(inquiry.parse(Object.fromEntries(body)))),
    },
  ],
  [
    "POST /password",
    {
      access: "admin",
      run: async (body, token) => json(await changeLocalPassword(token, body)),
    },
  ],
  [
    "POST /logout",
    {
      access: "admin",
      run: async () => {
        await endLocal();
        return json(true);
      },
    },
  ],
  [
    "POST /projects",
    { access: "admin", run: async (body) => json(await updateLocal(body)) },
  ],
  ["POST /content", { access: "admin", run: updateContent }],
  [
    "POST /moons",
    { access: "admin", run: async (body) => json(await saveMoons(body)) },
  ],
  [
    "POST /track",
    {
      access: "admin",
      run: async (body) => {
        await changeTrack(body);
        return json(true);
      },
    },
  ],
]);

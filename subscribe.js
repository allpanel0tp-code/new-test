import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const sub = await req.json();
  if (!sub?.endpoint) return Response.json({ error: "bad subscription" }, { status: 400 });
  const id = createHash("sha256").update(sub.endpoint).digest("hex");
  await getStore("subs").setJSON(id, sub);
  return Response.json({ ok: true });
};
export const config = { path: "/api/subscribe" };

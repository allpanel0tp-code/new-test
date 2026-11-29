import { getStore } from "@netlify/blobs";
import webpush from "web-push";
export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (req.headers.get("x-api-key") !== process.env.ADMIN_API_KEY)
    return Response.json({ error: "API key ভুল" }, { status: 401 });
  const { title = "P Notify", message } = await req.json();
  if (!message) return Response.json({ error: "বার্তা খালি" }, { status: 400 });
  webpush.setVapidDetails(process.env.VAPID_SUBJECT, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  const store = getStore("subs");
  const { blobs } = await store.list();
  const payload = JSON.stringify({ title, body: message });
  let sent = 0, failed = 0;
  await Promise.all(blobs.map(async ({ key }) => {
    const sub = await store.get(key, { type: "json" });
    try { await webpush.sendNotification(sub, payload); sent++; }
    catch (e) {
      failed++;
      if (e.statusCode === 404 || e.statusCode === 410) await store.delete(key); // মেয়াদ শেষ
    }
  }));
  return Response.json({ sent, failed, total: blobs.length });
};
export const config = { path: "/api/send" };

import { getStore } from "@netlify/blobs";
export default async () => {
  const { blobs } = await getStore("subs").list();
  return Response.json({ publicKey: process.env.VAPID_PUBLIC_KEY, count: blobs.length });
};
export const config = { path: "/api/config" };

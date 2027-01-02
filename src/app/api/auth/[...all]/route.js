import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handler = toNextJsHandler(auth);

// আগের database connection ভেঙে গেলে আবার connect করবে
async function handle(method, request) {
  await globalThis._mongoClient.connect();
  return handler[method](request);
}

export async function GET(request) {
  return handle("GET", request);
}

export async function POST(request) {
  return handle("POST", request);
}

import { NextResponse } from "next/server";
import { backendRequest } from "@/lib/api";

// Forward authentication results to the backend server

export async function POST(req: Request) {
  const payload = await req.json();
  try {
    await backendRequest(`/api/auth/twitter/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("backend sync failed", err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}

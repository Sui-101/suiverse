import { NextResponse } from "next/server";
import { BACKEND_BASE_URL } from "@/lib/config";

// Forward authentication results to the backend server

export async function POST(req: Request) {
  const payload = await req.json();
  try {
    await fetch(`${BACKEND_BASE_URL}/api/auth/twitter/sync`, {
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

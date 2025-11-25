import { NextRequest, NextResponse } from "next/server";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080";

export async function POST(req: NextRequest) {
  try {
    // Forward the Authorization header from the browser
    const authHeader = req.headers.get("authorization") || "";

    // Read JSON body from the client
    const body = await req.json();

    // Call your Go backend: POST /v1/patients
    const upstreamRes = await fetch(`${API_BASE}/v1/patients`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(body),
    });

    // Read response as text first (might be JSON or HTML on error)
    const text = await upstreamRes.text();

    let json: any;
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      // Backend returned non-JSON (e.g. HTML error page)
      json = { error: "Upstream error", raw: text };
    }

    // If upstream failed, return a JSON error
    if (!upstreamRes.ok) {
      return NextResponse.json(
        { error: json.error || "Failed to create patient" },
        { status: upstreamRes.status }
      );
    }

    // Success: return backend JSON as-is
    return NextResponse.json(json, { status: upstreamRes.status });
  } catch (err) {
    console.error("Create patient proxy error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

import { type NextRequest, NextResponse } from "next/server";
import { joinServiceUrl } from "@/lib/join-service-url";

const EXPRESS_API_URL = process.env.EXPRESS_API_URL || "http://localhost:3000";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const response = await fetch(
      joinServiceUrl(EXPRESS_API_URL, `musics/${encodeURIComponent(id)}/video`),
      { cache: "no-store" }
    );
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching video from Express API:", error);
    return NextResponse.json(
      { error: "Failed to fetch video" },
      { status: 502 }
    );
  }
}

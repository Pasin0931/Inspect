import { NextResponse, type NextRequest } from "next/server"

export async function GET(req: NextRequest) {
    const text = req.nextUrl.searchParams.get("text") ?? ""

    try {
        const res = await fetch(
            `${process.env.BACKEND_URL}/api/sentiment?text=${encodeURIComponent(text)}`,
            { headers: { "X-API-Key": process.env.API_KEY! } }
        )

        return NextResponse.json(await res.json(), { status: res.status })
    } catch (error) {
        console.error("Backend request failed:", error)
        return NextResponse.json({ detail: "Backend unavailable" }, { status: 502 })
    }
}
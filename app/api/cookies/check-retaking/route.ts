import { NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET() {
  try {
    const cookieStore = await cookies()
    const retakingCookie = cookieStore.get("retaking_questionnaire")
    
    return NextResponse.json({
      isRetaking: retakingCookie?.value === "true"
    })
  } catch (error) {
    console.error("[Check Retaking] Error checking retaking cookie:", error)
    return NextResponse.json({ isRetaking: false })
  }
}
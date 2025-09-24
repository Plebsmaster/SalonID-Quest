import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

interface UpgradeResult {
  new_questionnaire_id: string
  previous_version: number
  new_version: number
  migrated_answers: number
  missing_questions: number
}

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()
    
    if (!email) {
      return NextResponse.json(
        { success: false, message: "Email is required" },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Get client ID
    const { data: client, error: clientError } = await supabase
      .from("clients")
      .select("id")
      .eq("email", email)
      .single()

    if (clientError || !client) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Client not found" 
        },
        { status: 404 }
      )
    }

    // Upgrade client to latest version
    const { data: upgrade, error: upgradeError } = await supabase
      .rpc('upgrade_client_to_latest', { p_client_id: client.id })
      .single() as { data: UpgradeResult | null; error: any }

    if (upgradeError) {
      console.error("Error upgrading questionnaire:", upgradeError)
      return NextResponse.json(
        { 
          success: false, 
          message: "Failed to upgrade questionnaire",
          error: upgradeError.message 
        },
        { status: 500 }
      )
    }

    if (!upgrade) {
      return NextResponse.json(
        { 
          success: false, 
          message: "No upgrade data returned" 
        },
        { status: 500 }
      )
    }

    const wasUpgraded = upgrade.previous_version < upgrade.new_version

    return NextResponse.json({
      success: true,
      upgraded: wasUpgraded,
      questionnaireId: upgrade.new_questionnaire_id,
      previousVersion: upgrade.previous_version,
      newVersion: upgrade.new_version,
      migratedAnswers: upgrade.migrated_answers,
      missingQuestions: upgrade.missing_questions,
      message: wasUpgraded 
        ? `Upgraded from version ${upgrade.previous_version} to ${upgrade.new_version}. ${upgrade.missing_questions} new questions to answer.`
        : `Already on latest version ${upgrade.new_version}.`
    })

  } catch (error) {
    console.error("Error in upgrade API:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    )
  }
}
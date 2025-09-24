import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    console.log("[Versioned] Submit questionnaire API called")
    const formData = await request.json()

    console.log("[Versioned] Received form data:", JSON.stringify(formData, null, 2))

    // Create Supabase client
    const supabase = await createClient()
    console.log("[Versioned] Supabase client created successfully")

    // Handle versioned submission using the new system
    const { data: result, error: submitError } = await supabase
      .rpc('handle_versioned_submission', {
        p_email: formData.email,
        p_form_data: formData
      })
      .single() as { data: { success: boolean; questionnaire_id: string; message: string } | null; error: any }

    if (submitError) {
      console.error("[Versioned] Submission error:", submitError)
      return NextResponse.json(
        {
          success: false,
          message: "Failed to save questionnaire",
          error: submitError.message
        },
        { status: 500 }
      )
    }

    if (!result || !result.success) {
      return NextResponse.json(
        {
          success: false,
          message: result?.message || "Submission failed"
        },
        { status: 400 }
      )
    }

    console.log("[Versioned] Questionnaire saved successfully:", result.questionnaire_id)

    // Get updated progress
    const { data: client } = await supabase
      .from("clients")
      .select("id")
      .eq("email", formData.email)
      .single()

    if (client) {
      const { data: progress } = await supabase
        .rpc('get_client_progress', { p_client_id: client.id })
        .single() as { data: any; error: any }

      return NextResponse.json({
        success: true,
        message: "Questionnaire saved successfully",
        questionnaireId: result.questionnaire_id,
        progress: {
          percentage: progress?.progress_percentage || 0,
          answeredQuestions: progress?.answered_questions || 0,
          totalQuestions: progress?.total_questions || 0,
          missingQuestions: progress?.missing_questions || 0,
          nextStep: progress?.next_missing_step
        }
      })
    }

    return NextResponse.json({
      success: true,
      message: "Questionnaire saved successfully",
      questionnaireId: result.questionnaire_id
    })

  } catch (error) {
    console.error("[Versioned] Error in submit API:", error)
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
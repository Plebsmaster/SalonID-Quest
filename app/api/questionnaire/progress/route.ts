import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Type definitions for database function returns
interface ProgressData {
  questionnaire_id: string | null
  version_number: number
  status: string
  total_questions: number
  answered_questions: number
  missing_questions: number
  next_missing_step: string | null
  progress_percentage: number
}

interface MissingQuestion {
  question_key: string
  ui_step_id: string
  data_type: string
  required: boolean
  position: number
}

interface AnsweredQuestion {
  question_key: string
  ui_step_id: string
  value: any
  status: string
  answered_at: string
}

interface ContinueData {
  can_continue: boolean
  questionnaire_id: string | null
  missing_count: number
  next_step: string | null
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')
    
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
          message: "Client not found",
          hasQuestionnaire: false 
        },
        { status: 404 }
      )
    }

    // Get client progress using the database function
    const { data: progress, error: progressError } = await supabase
      .rpc('get_client_progress', { p_client_id: client.id })
      .single() as { data: ProgressData | null; error: any }

    if (progressError) {
      console.error("Error getting progress:", progressError)
      return NextResponse.json(
        { 
          success: false, 
          message: "Failed to get progress",
          error: progressError.message 
        },
        { status: 500 }
      )
    }

    // Get missing questions
    const { data: missingQuestions, error: missingError } = await supabase
      .rpc('get_missing_questions', { p_client_id: client.id }) as { data: MissingQuestion[] | null; error: any }

    if (missingError) {
      console.error("Error getting missing questions:", missingError)
    }

    // Get answered questions
    const { data: answeredQuestions, error: answeredError } = await supabase
      .rpc('get_answered_questions', { p_client_id: client.id }) as { data: AnsweredQuestion[] | null; error: any }

    if (answeredError) {
      console.error("Error getting answered questions:", answeredError)
    }

    // Build response
    const response = {
      success: true,
      questionnaire: {
        id: progress?.questionnaire_id,
        version: progress?.version_number,
        status: progress?.status || 'not_started',
        progress: {
          percentage: progress?.progress_percentage || 0,
          totalQuestions: progress?.total_questions || 0,
          answeredQuestions: progress?.answered_questions || 0,
          missingCount: progress?.missing_questions || 0
        },
        nextStep: progress?.next_missing_step,
        canContinue: (progress?.missing_questions || 0) > 0 && progress?.status === 'in_progress',
        missingQuestions: missingQuestions || [],
        answeredQuestions: answeredQuestions || []
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error("Error in progress API:", error)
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

// Check if client can continue questionnaire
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

    // Check if client can continue
    const { data, error } = await supabase
      .rpc('can_continue_questionnaire', { p_email: email })
      .single() as { data: ContinueData | null; error: any }

    if (error) {
      console.error("Error checking continuation:", error)
      return NextResponse.json(
        { 
          success: false, 
          message: "Failed to check questionnaire status",
          error: error.message 
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      canContinue: data?.can_continue || false,
      questionnaireId: data?.questionnaire_id,
      missingCount: data?.missing_count || 0,
      nextStep: data?.next_step || null
    })

  } catch (error) {
    console.error("Error in continue check API:", error)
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
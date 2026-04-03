import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { supabaseStorage, STORAGE_BUCKET, generateFolderName } from '@/lib/supabase-storage'

const ALLOWED_EXTENSIONS = ['.pdf', '.ai', '.eps']
const MAX_FILE_SIZE = 5 * 1024 * 1024

export async function POST(request: NextRequest) {
  console.log('[Admin Upload Logo] Request received')

  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return request.cookies.getAll() },
          setAll() {},
        },
      }
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const serviceSupabase = createServiceRoleClient()
    const { data: adminUser, error: adminError } = await serviceSupabase
      .from('admin_users')
      .select('id, email, is_active')
      .eq('email', user.email)
      .eq('is_active', true)
      .single()

    if (adminError || !adminUser) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const clientEmail = formData.get('clientEmail') as string

    if (!file) {
      return NextResponse.json({ error: 'Geen bestand meegegeven' }, { status: 400 })
    }
    if (!clientEmail) {
      return NextResponse.json({ error: 'clientEmail is verplicht' }, { status: 400 })
    }

    const fileExtension = '.' + file.name.toLowerCase().split('.').pop()
    if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
      return NextResponse.json(
        { error: 'Ongeldig bestandstype. Alleen .pdf, .ai en .eps zijn toegestaan.' },
        { status: 400 }
      )
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `Bestand te groot. Maximum is ${MAX_FILE_SIZE / 1024 / 1024} MB.` },
        { status: 400 }
      )
    }

    const { data: client, error: clientError } = await serviceSupabase
      .from('clients')
      .select('id, email, shopify_customer_id')
      .eq('email', clientEmail)
      .single()

    if (clientError || !client) {
      return NextResponse.json({ error: 'Klant niet gevonden' }, { status: 404 })
    }

    if (!client.shopify_customer_id) {
      return NextResponse.json(
        { error: 'Klant heeft geen Shopify ID — kan map niet bepalen' },
        { status: 400 }
      )
    }

    const folderName = generateFolderName(client.email, client.shopify_customer_id)
    console.log('[Admin Upload Logo] Target folder:', folderName)

    const { data: existingFiles, error: listError } = await supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .list(folderName)

    if (!listError && existingFiles && existingFiles.length > 0) {
      const logoFiles = existingFiles
        .filter(f => f.name.toLowerCase().startsWith('logo.'))
        .map(f => `${folderName}/${f.name}`)

      if (logoFiles.length > 0) {
        console.log('[Admin Upload Logo] Deleting existing logo files:', logoFiles)
        const { error: deleteError } = await supabaseStorage.storage
          .from(STORAGE_BUCKET)
          .remove(logoFiles)

        if (deleteError) {
          console.error('[Admin Upload Logo] Failed to delete old logo:', deleteError)
        } else {
          console.log('[Admin Upload Logo] Old logo(s) deleted:', logoFiles)
        }
      }
    }

    const newFileName = `logo${fileExtension}`
    const filePath = `${folderName}/${newFileName}`

    const { error: uploadError } = await supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, { cacheControl: '3600', upsert: true })

    if (uploadError) {
      console.error('[Admin Upload Logo] Upload error:', uploadError)
      return NextResponse.json({ error: uploadError.message }, { status: 500 })
    }

    const { data: urlData } = supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath)

    const publicUrl = urlData.publicUrl
    console.log('[Admin Upload Logo] Uploaded to:', publicUrl)

    const { data: designResponse, error: fetchError } = await serviceSupabase
      .from('design_responses')
      .select('data')
      .eq('client_id', client.id)
      .single()

    if (fetchError || !designResponse) {
      console.warn('[Admin Upload Logo] Could not fetch design_response to update JSONB')
    } else {
      const updatedData = {
        ...(designResponse.data || {}),
        naamLogo: file.name,
        afbeeldingsURL: publicUrl,
      }

      const { error: updateError } = await serviceSupabase
        .from('design_responses')
        .update({ data: updatedData })
        .eq('client_id', client.id)

      if (updateError) {
        console.error('[Admin Upload Logo] Failed to update design_responses.data:', updateError)
      } else {
        console.log('[Admin Upload Logo] design_responses.data updated (naamLogo + afbeeldingsURL)')
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Logo succesvol overschreven',
      fileName: newFileName,
      url: publicUrl,
    })

  } catch (error) {
    console.error('[Admin Upload Logo] Unexpected error:', error)
    return NextResponse.json(
      { error: 'Interne serverfout', details: error instanceof Error ? error.message : 'Onbekend' },
      { status: 500 }
    )
  }
}

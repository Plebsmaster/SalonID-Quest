import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { supabaseStorage, STORAGE_BUCKET, generateFolderName } from '@/lib/supabase-storage'

const ALLOWED_EXTENSIONS = ['.pdf', '.ai', '.eps']
const MAX_FILE_SIZE = 5 * 1024 * 1024

// Magic bytes: %PDF (PDF and AI-as-PDF) and %!PS (PostScript, EPS, AI-as-PS)
const MAGIC_PDF = [0x25, 0x50, 0x44, 0x46] // %PDF
const MAGIC_PS  = [0x25, 0x21, 0x50, 0x53] // %!PS

function hasValidMagicBytes(bytes: Uint8Array): boolean {
  const matchesPDF = MAGIC_PDF.every((b, i) => bytes[i] === b)
  const matchesPS  = MAGIC_PS.every((b, i) => bytes[i] === b)
  return matchesPDF || matchesPS
}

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

    // Extension check
    const fileExtension = '.' + file.name.toLowerCase().split('.').pop()
    if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
      return NextResponse.json(
        { error: 'Ongeldig bestandstype. Alleen .pdf, .ai en .eps zijn toegestaan.' },
        { status: 400 }
      )
    }

    // Size check
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `Bestand te groot. Maximum is ${MAX_FILE_SIZE / 1024 / 1024} MB.` },
        { status: 400 }
      )
    }

    // Magic byte check (content sniff)
    const fileBuffer = await file.arrayBuffer()
    const headerBytes = new Uint8Array(fileBuffer.slice(0, 8))
    if (!hasValidMagicBytes(headerBytes)) {
      return NextResponse.json(
        { error: 'Bestandsinhoud komt niet overeen met het opgegeven type (.pdf/.ai/.eps).' },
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

    // STRICT: list existing files — failure stops the process
    const { data: existingFiles, error: listError } = await supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .list(folderName)

    if (listError) {
      console.error('[Admin Upload Logo] Failed to list folder:', listError)
      return NextResponse.json(
        { error: `Kan bestanden in map niet ophalen: ${listError.message}` },
        { status: 500 }
      )
    }

    // STRICT: delete all logo.* files — failure stops the process
    const logoFiles = (existingFiles || [])
      .filter(f => f.name.toLowerCase().startsWith('logo.'))
      .map(f => `${folderName}/${f.name}`)

    if (logoFiles.length > 0) {
      console.log('[Admin Upload Logo] Deleting existing logo files:', logoFiles)
      const { error: deleteError } = await supabaseStorage.storage
        .from(STORAGE_BUCKET)
        .remove(logoFiles)

      if (deleteError) {
        console.error('[Admin Upload Logo] Failed to delete old logo:', deleteError)
        return NextResponse.json(
          { error: `Oud logo kon niet verwijderd worden: ${deleteError.message}` },
          { status: 500 }
        )
      }
      console.log('[Admin Upload Logo] Old logo(s) deleted:', logoFiles)
    }

    // Upload new logo using the already-read buffer
    const newFileName = `logo${fileExtension}`
    const filePath = `${folderName}/${newFileName}`

    const { error: uploadError } = await supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, fileBuffer, { cacheControl: '3600', upsert: true, contentType: file.type || 'application/octet-stream' })

    if (uploadError) {
      console.error('[Admin Upload Logo] Upload error:', uploadError)
      return NextResponse.json({ error: uploadError.message }, { status: 500 })
    }

    const { data: urlData } = supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath)

    const publicUrl = urlData.publicUrl
    console.log('[Admin Upload Logo] Uploaded to:', publicUrl)

    // STRICT: update design_responses.data — if update fails, rollback the upload
    const { data: designResponse, error: fetchError } = await serviceSupabase
      .from('design_responses')
      .select('data')
      .eq('client_id', client.id)
      .single()

    if (fetchError || !designResponse) {
      console.error('[Admin Upload Logo] Could not fetch design_response:', fetchError)
      // Rollback: remove just-uploaded file
      await supabaseStorage.storage.from(STORAGE_BUCKET).remove([filePath])
      return NextResponse.json(
        { error: 'Metadata kon niet opgehaald worden. Upload ongedaan gemaakt.' },
        { status: 500 }
      )
    }

    const updatedData = {
      ...(designResponse.data || {}),
      naamLogo: newFileName,
      afbeeldingsURL: publicUrl,
    }

    const { error: updateError } = await serviceSupabase
      .from('design_responses')
      .update({ data: updatedData })
      .eq('client_id', client.id)

    if (updateError) {
      console.error('[Admin Upload Logo] Failed to update design_responses.data:', updateError)
      // Rollback: remove just-uploaded file
      await supabaseStorage.storage.from(STORAGE_BUCKET).remove([filePath])
      return NextResponse.json(
        { error: `Metadata-update mislukt: ${updateError.message}. Upload ongedaan gemaakt.` },
        { status: 500 }
      )
    }

    console.log('[Admin Upload Logo] design_responses.data updated (naamLogo + afbeeldingsURL)')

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

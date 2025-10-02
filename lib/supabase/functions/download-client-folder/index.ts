import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient as createWebDAVClient } from "npm:webdav@5.3.0"

const WEBDAV_URL = "https://webdav.hidrive.strato.com/"
const WEBDAV_USERNAME = "adminsalonid"
const WEBDAV_PASSWORD = "2x%r+RqfJW%85Qn"

serve(async (req) => {
  try {
    const { email, shopify_customer_id } = await req.json()

    if (!email || !shopify_customer_id) {
      return new Response(JSON.stringify({ error: "Missing email or shopify_customer_id" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      })
    }

    const webdavClient = createWebDAVClient(WEBDAV_URL, {
      username: WEBDAV_USERNAME,
      password: WEBDAV_PASSWORD,
    })

    const folderPath = `/SalonID/Graphic/Design/${email} - ${shopify_customer_id}/`

    console.log(`Checking folder: ${folderPath}`)

    // Check if folder exists
    const exists = await webdavClient.exists(folderPath)
    if (!exists) {
      return new Response(JSON.stringify({ error: "Folder not found for this client" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      })
    }

    // Get all files in the folder recursively
    const contents = await webdavClient.getDirectoryContents(folderPath, { deep: true })

    if (contents.length === 0) {
      return new Response(JSON.stringify({ error: "Folder is empty" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      })
    }

    // Create ZIP file
    const JSZip = (await import("npm:jszip@3.10.1")).default
    const zip = new JSZip()

    for (const item of contents) {
      if (item.type === "file") {
        const fileContent = await webdavClient.getFileContents(item.filename)
        const relativePath = item.filename.replace(folderPath, "")
        zip.file(relativePath, fileContent)
      }
    }

    const zipContent = await zip.generateAsync({ type: "uint8array" })

    return new Response(zipContent, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="salonid-${email}-${shopify_customer_id}.zip"`
      }
    })

  } catch (error) {
    console.error("Error:", error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    })
  }
})
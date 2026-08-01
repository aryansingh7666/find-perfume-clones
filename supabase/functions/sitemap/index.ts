import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''

serve(async (req) => {
  const supabase = createClient(supabaseUrl, supabaseKey)

  // Fetch luxury perfumes to get dynamic slugs
  const { data: perfumes, error } = await supabase
    .from('luxury_perfumes')
    .select('slug, created_at')
    
  if (error) {
    console.error("Error fetching perfumes:", error)
    return new Response('Error fetching perfumes', { status: 500 })
  }

  const siteUrl = 'https://findperfumeclones.com'
  const today = new Date().toISOString()

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`

  // 1. Static Pages
  const staticPages = [
    { url: '', priority: '1.0' },
    { url: '/browse.html', priority: '0.9' },
  ]

  for (const page of staticPages) {
    xml += `  <url>\n`
    xml += `    <loc>${siteUrl}${page.url}</loc>\n`
    xml += `    <lastmod>${today}</lastmod>\n`
    xml += `    <changefreq>daily</changefreq>\n`
    xml += `    <priority>${page.priority}</priority>\n`
    xml += `  </url>\n`
  }

  // 2. Dynamic Perfume Pages
  if (perfumes) {
    for (const perfume of perfumes) {
      xml += `  <url>\n`
      xml += `    <loc>${siteUrl}/perfume.html?slug=${perfume.slug}</loc>\n`
      
      // Use the database timestamp if available, else today
      const modDate = perfume.created_at ? new Date(perfume.created_at).toISOString() : today
      
      xml += `    <lastmod>${modDate}</lastmod>\n`
      xml += `    <changefreq>weekly</changefreq>\n`
      xml += `    <priority>0.7</priority>\n`
      xml += `  </url>\n`
    }
  }

  xml += `</urlset>`

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' },
  })
})

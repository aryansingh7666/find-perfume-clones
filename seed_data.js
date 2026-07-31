import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase credentials in .env")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function seed() {
  console.log("Starting DB seeding...")

  // 1. Insert Luxury Perfume
  const { data: luxury, error: err1 } = await supabase
    .from('luxury_perfumes')
    .insert({
      name: "Baccarat Rouge 540",
      brand: "Maison Francis Kurkdjian",
      description: "A luminous and sophisticated fragrance.",
      top_notes: "Saffron, Jasmine",
      heart_notes: "Amberwood, Ambergris",
      base_notes: "Fir Resin, Cedar",
      category: "Date Night",
      price: 28500,
      image_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuCABzubaH4_nmpc5MAlo9qx4g5mqKb_y671yl-6HybvCiYs2LqI7qQwS7k6CIrBGl03_9M2Dts0gU8n_oa082GhC6o2H9mUXES6aG_M4IkIYR3I7zbv-bH_feWY_QocyPlh-HjcXOlYKJT2Ht2s0PX4PPAKFFnwtCGk6XzoHm43Cj4IX1qKXRlkFqQwJUZyULSIKociul5fEx4kQpSAjUXFGXrAJuU96f9pK-0ZutkHjOWyI082Qi99iQ", // Placeholder for actual image
      slug: "baccarat-rouge-540"
    })
    .select()

  if (err1) {
    console.error("Error inserting luxury_perfume:", err1)
    return
  }
  
  const luxuryId = luxury[0].id
  console.log("Inserted luxury perfume with ID:", luxuryId)

  // 2. Insert Clone Perfume
  const { data: clone, error: err2 } = await supabase
    .from('clone_perfumes')
    .insert({
      name: "Club De Nuit Untold",
      brand: "Armaf",
      price: 2499,
      image_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuCABzubaH4_nmpc5MAlo9qx4g5mqKb_y671yl-6HybvCiYs2LqI7qQwS7k6CIrBGl03_9M2Dts0gU8n_oa082GhC6o2H9mUXES6aG_M4IkIYR3I7zbv-bH_feWY_QocyPlh-HjcXOlYKJT2Ht2s0PX4PPAKFFnwtCGk6XzoHm43Cj4IX1qKXRlkFqQwJUZyULSIKociul5fEx4kQpSAjUXFGXrAJuU96f9pK-0ZutkHjOWyI082Qi99iQ", // Placeholder for actual image
      rating: 4.5
    })
    .select()

  if (err2) {
    console.error("Error inserting clone_perfume:", err2)
    return
  }
  
  const cloneId = clone[0].id
  console.log("Inserted clone perfume with ID:", cloneId)

  // 3. Insert Match
  const { error: err3 } = await supabase
    .from('matches')
    .insert({
      luxury_perfume_id: luxuryId,
      clone_perfume_id: cloneId,
      match_label: "Closest Match",
      match_notes: "Very similar opening, great longevity."
    })

  if (err3) {
    console.error("Error inserting match:", err3)
    return
  }
  console.log("Inserted match")

  // 4. Insert Affiliate Link
  const { error: err4 } = await supabase
    .from('affiliate_links')
    .insert({
      clone_perfume_id: cloneId,
      retailer: "Amazon",
      url: "https://www.amazon.in/dp/B00PLACEHOLDER",
      last_updated: new Date().toISOString()
    })

  if (err4) {
    console.error("Error inserting affiliate link:", err4)
    return
  }
  console.log("Inserted affiliate link")
  
  console.log("Seeding complete!")
}

seed()

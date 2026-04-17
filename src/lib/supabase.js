import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://uewaejgfqkbxlqhbrhww.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVld2FlamdmcWtieGxxaGJyaHd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzMTgxNjQsImV4cCI6MjA5MTg5NDE2NH0.Z6gfE0acVfz4H8ovrA1X-wv7qqmRahdkWdgZNykaTj0"

console.log("Detectado en CRA - URL:", supabaseUrl) // Debería mostrar la URL ahora

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
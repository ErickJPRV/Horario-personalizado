import { createClient } from '@supabase/supabase-js'

// Intentamos leer de process.env (estándar de Create React App)
// Si no existen, usamos las cadenas de texto como "respaldo" (fallback)
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || "https://uewaejgfqkbxlqhbrhww.supabase.co";
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVld2FlamdmcWtieGxxaGJyaHd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzMTgxNjQsImV4cCI6MjA5MTg5NDE2NH0.Z6gfE0acVfz4H8ovrA1X-wv7qqmRahdkWdgZNykaTj0";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
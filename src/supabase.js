import { createClient } from '@supabase/supabase-js'

// Clave publicable: está hecha para ir en la página. Los datos se protegen con reglas de acceso en la base.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_KEY
)

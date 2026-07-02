import { createClient } from '@supabase/supabase-js'


const supabaseUrl = "https://isfihildkkkqabzaypmb.supabase.co"

const supabaseKey = "sb_publishable_bBy6HwM2BaouCIR-bVauZA_IEL3qu5x"


export const supabase =
createClient(
supabaseUrl,
supabaseKey
)
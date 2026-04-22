import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://skslgjqdgrynegtpraod.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrc2xnanFkZ3J5bmVndHByYW9kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjgyMjAzOSwiZXhwIjoyMDkyMzk4MDM5fQ.tondPtL4ikCzwmYAq2z9tPvmm8u-IzUQ4P1izVz_dKI'

export const supabase = createClient(supabaseUrl, supabaseKey);
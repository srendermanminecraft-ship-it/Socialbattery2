import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zqgsdavgqvwumqpzjniy.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpxZ3NkYXZncXZ3dW1xcHpqbml5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4MjAyMTQsImV4cCI6MjA5MjM5NjIxNH0.8VHRE9EpZxChqk5ZXBTJMOh0ebliur_OITESNpFozpg'

export const supabase = createClient(supabaseUrl, supabaseKey);
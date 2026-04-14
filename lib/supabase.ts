import { createClient } from '@supabase/supabase-js';
import { KeystrokeEvent } from '@/types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function submitSession(
  wpm: number,
  accuracy: number,
  rawData: KeystrokeEvent[]
): Promise<void> {
  const { error } = await supabase.from('typing_sessions').insert({
    wpm,
    accuracy,
    raw_data: rawData,
  });

  if (error) {
    throw new Error(error.message);
  }
}

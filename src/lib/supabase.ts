import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

/** .env에 값이 채워졌는지 여부 — false면 Supabase 호출 불가 */
export const isSupabaseConfigured = !!supabaseUrl && !!supabaseAnonKey;

// 환경변수 없을 때 더미값으로 초기화 — createClient가 앱 시작 시 crash하는 것 방지
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-key",
);

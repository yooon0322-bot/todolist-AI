// Supabase 클라이언트 설정
import { createClient } from '@supabase/supabase-js'

// 환경 변수에서 Supabase URL과 anon key를 가져옵니다
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Supabase 클라이언트를 생성합니다
// 이 클라이언트를 통해 데이터베이스에 접근할 수 있습니다
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Todo 아이템의 타입을 정의합니다
export interface Todo {
  id: number
  title: string
  description: string | null
  is_completed: boolean
  created_at: string
  updated_at: string
}


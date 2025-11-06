'use client'

import { useEffect, useState } from 'react'
import { supabase, Todo } from '@/lib/supabase'

export default function Home() {
  // 할 일 목록을 저장할 state
  const [todos, setTodos] = useState<Todo[]>([])
  // 새로운 할 일의 제목을 저장할 state
  const [newTitle, setNewTitle] = useState('')
  // 새로운 할 일의 설명을 저장할 state
  const [newDescription, setNewDescription] = useState('')
  // 로딩 상태를 저장할 state
  const [loading, setLoading] = useState(false)

  // 페이지가 로드될 때 할 일 목록을 가져옵니다
  useEffect(() => {
    console.log('📋 페이지 로드 - 할 일 목록 가져오기 시작')
    fetchTodos()
  }, [])

  // 데이터베이스에서 모든 할 일을 가져오는 함수
  const fetchTodos = async () => {
    try {
      console.log('🔍 데이터베이스에서 할 일 목록 조회 중...')
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('❌ 할 일 목록 가져오기 실패:', error)
        throw error
      }

      console.log('✅ 할 일 목록 가져오기 성공:', data)
      setTodos(data || [])
    } catch (error) {
      console.error('❌ 에러 발생:', error)
      alert('할 일 목록을 불러오는데 실패했습니다.')
    }
  }

  // 새로운 할 일을 추가하는 함수
  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newTitle.trim()) {
      alert('할 일 제목을 입력해주세요!')
      return
    }

    setLoading(true)
    try {
      console.log('➕ 새로운 할 일 추가 중...', { title: newTitle, description: newDescription })
      
      const { data, error } = await supabase
        .from('todos')
        .insert([
          {
            title: newTitle.trim(),
            description: newDescription.trim() || null,
            is_completed: false,
          },
        ])
        .select()

      if (error) {
        console.error('❌ 할 일 추가 실패:', error)
        throw error
      }

      console.log('✅ 할 일 추가 성공:', data)
      
      // 입력 필드 초기화
      setNewTitle('')
      setNewDescription('')
      
      // 목록 다시 불러오기
      fetchTodos()
    } catch (error) {
      console.error('❌ 에러 발생:', error)
      alert('할 일을 추가하는데 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  // 할 일의 완료 상태를 토글하는 함수
  const toggleTodo = async (id: number, currentStatus: boolean) => {
    try {
      console.log('🔄 할 일 완료 상태 변경 중...', { id, currentStatus, newStatus: !currentStatus })
      
      const { error } = await supabase
        .from('todos')
        .update({ is_completed: !currentStatus })
        .eq('id', id)

      if (error) {
        console.error('❌ 할 일 상태 변경 실패:', error)
        throw error
      }

      console.log('✅ 할 일 상태 변경 성공')
      
      // 목록 다시 불러오기
      fetchTodos()
    } catch (error) {
      console.error('❌ 에러 발생:', error)
      alert('할 일 상태를 변경하는데 실패했습니다.')
    }
  }

  // 할 일을 삭제하는 함수
  const deleteTodo = async (id: number) => {
    if (!confirm('정말로 이 할 일을 삭제하시겠습니까?')) {
      return
    }

    try {
      console.log('🗑️ 할 일 삭제 중...', { id })
      
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('❌ 할 일 삭제 실패:', error)
        throw error
      }

      console.log('✅ 할 일 삭제 성공')
      
      // 목록 다시 불러오기
      fetchTodos()
    } catch (error) {
      console.error('❌ 에러 발생:', error)
      alert('할 일을 삭제하는데 실패했습니다.')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            ✨ 할 일 목록
          </h1>
          <p className="text-gray-600">
            누구나 사용할 수 있는 간단한 TodoList
          </p>
        </div>

        {/* 할 일 추가 폼 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <form onSubmit={addTodo} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                할 일 제목 *
              </label>
              <input
                id="title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="예: 장보기, 운동하기, 책 읽기..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                disabled={loading}
              />
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                설명 (선택)
              </label>
              <textarea
                id="description"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="상세한 내용을 입력하세요..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 transform hover:scale-105 active:scale-95"
            >
              {loading ? '추가 중...' : '➕ 할 일 추가'}
            </button>
          </form>
        </div>

        {/* 할 일 목록 */}
        <div className="space-y-3">
          {todos.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
              <p className="text-lg">📝 아직 할 일이 없습니다.</p>
              <p className="text-sm mt-2">위에서 새로운 할 일을 추가해보세요!</p>
            </div>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className={`bg-white rounded-lg shadow-md p-5 transition duration-200 hover:shadow-xl ${
                  todo.is_completed ? 'opacity-75' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* 체크박스 */}
                  <button
                    onClick={() => toggleTodo(todo.id, todo.is_completed)}
                    className="flex-shrink-0 mt-1"
                  >
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                        todo.is_completed
                          ? 'bg-green-500 border-green-500'
                          : 'border-gray-300 hover:border-green-500'
                      }`}
                    >
                      {todo.is_completed && (
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path d="M5 13l4 4L19 7"></path>
                        </svg>
                      )}
                    </div>
                  </button>

                  {/* 내용 */}
                  <div className="flex-1">
                    <h3
                      className={`font-semibold text-lg ${
                        todo.is_completed
                          ? 'line-through text-gray-400'
                          : 'text-gray-800'
                      }`}
                    >
                      {todo.title}
                    </h3>
                    {todo.description && (
                      <p
                        className={`mt-1 text-sm ${
                          todo.is_completed ? 'text-gray-400' : 'text-gray-600'
                        }`}
                      >
                        {todo.description}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-gray-400">
                      {new Date(todo.created_at).toLocaleString('ko-KR')}
                    </p>
                  </div>

                  {/* 삭제 버튼 */}
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="flex-shrink-0 text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition"
                    title="삭제"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 통계 */}
        {todos.length > 0 && (
          <div className="mt-6 bg-white rounded-lg shadow p-4 text-center text-gray-600">
            <p>
              전체 <span className="font-bold text-blue-600">{todos.length}</span>개 
              {' | '}
              완료 <span className="font-bold text-green-600">{todos.filter(t => t.is_completed).length}</span>개
              {' | '}
              미완료 <span className="font-bold text-orange-600">{todos.filter(t => !t.is_completed).length}</span>개
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
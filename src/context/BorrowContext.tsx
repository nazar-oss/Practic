import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import type { Book } from '@/types/book'
import type { BorrowContextType, BorrowItem } from '@/types/borrow'
import { API_BASE_URL, useAuth } from '@/context/AuthContext'

const BorrowContext = createContext<BorrowContextType | undefined>(undefined)

interface ApiLoanRecord {
  id: number
  borrowedAt: string
  book: {
    id: number
    title: string
    author: string
    publishYear?: number | null
    category?: { name: string } | null
  }
}

export function BorrowProvider({ children }: { children: ReactNode }) {
  const { token, isAuthenticated } = useAuth()
  const [borrowedBooks, setBorrowedBooks] = useState<BorrowItem[]>([])

  const refreshBorrows = useCallback(async () => {
    if (!token) {
      setBorrowedBooks([])
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/loans/my`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) return

      const data = (await res.json()) as ApiLoanRecord[]
      const mapped: BorrowItem[] = data.map((item) => ({
        loanId: item.id,
        reservedAt: item.borrowedAt,
        book: {
          id: item.book.id,
          title: item.book.title,
          author: item.book.author,
          genre: item.book.category?.name || 'ЛІТЕРАТУРА',
          year: item.book.publishYear || 2024,
          available: 1,
        },
      }))
      setBorrowedBooks(mapped)
    } catch (error) {
      console.error('Не вдалося завантажити особисту полицю:', error)
    }
  }, [token])

  useEffect(() => {
    if (isAuthenticated) {
      void refreshBorrows()
    } else {
      setBorrowedBooks([])
    }
  }, [isAuthenticated, refreshBorrows])

  const addBorrow = useCallback(
    async (book: Book) => {
      if (!token) {
        throw new Error('Увійдіть в акаунт, щоб взяти книгу на полицю.')
      }

      const res = await fetch(`${API_BASE_URL}/loans`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookId: book.id }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Не вдалося забронювати книгу.')
      }

      await refreshBorrows()
    },
    [token, refreshBorrows],
  )

  const removeBorrow = useCallback(
    async (bookId: number) => {
      if (!token) return
      const target = borrowedBooks.find((item) => item.book.id === bookId)
      if (!target?.loanId) return

      const res = await fetch(`${API_BASE_URL}/loans/${target.loanId}/return`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Помилка повернення книги.')
      }

      await refreshBorrows()
    },
    [token, borrowedBooks, refreshBorrows],
  )

  const clearBorrows = useCallback(() => {
    setBorrowedBooks([])
  }, [])

  const isBookReserved = useCallback(
    (bookId: number) => borrowedBooks.some((item) => item.book.id === bookId),
    [borrowedBooks],
  )

  const contextValue = useMemo(
    () => ({
      borrowedBooks,
      addBorrow,
      removeBorrow,
      refreshBorrows,
      clearBorrows,
      isBookReserved,
      totalReserved: borrowedBooks.length,
    }),
    [
      borrowedBooks,
      addBorrow,
      removeBorrow,
      refreshBorrows,
      clearBorrows,
      isBookReserved,
    ],
  )

  return (
    <BorrowContext.Provider value={contextValue}>
      {children}
    </BorrowContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBorrow(): BorrowContextType {
  const context = useContext(BorrowContext)
  if (context === undefined) {
    throw new Error('useBorrow must be used within a BorrowProvider')
  }
  return context
}
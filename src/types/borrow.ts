import type { Book } from '@/types/book'

export interface BorrowItem {
  loanId?: number
  book: Book
  reservedAt: string
}

export interface BorrowContextType {
  borrowedBooks: BorrowItem[]
  addBorrow: (book: Book) => Promise<void>
  removeBorrow: (bookId: number) => Promise<void>
  refreshBorrows: () => Promise<void>
  clearBorrows: () => void
  isBookReserved: (bookId: number) => boolean
  totalReserved: number
}
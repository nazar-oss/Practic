import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Button from '@/components/Button/Button'
import { useAuth } from '@/context/AuthContext'
import { useBorrow } from '@/context/BorrowContext'
import type { Book } from '@/types/book'
import './BookCard.css'

interface BookCardProps {
  book: Book
  onReserve: (book: Book) => void
}

function BookCard({ book, onReserve }: BookCardProps) {
  const { isAuthenticated } = useAuth()
  const { addBorrow, isBookReserved } = useBorrow()
  const navigate = useNavigate()

  const isReserved = isBookReserved(book.id)
  const isAvailable = book.available > 0

  const handleClick = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    try {
      await addBorrow(book)
      onReserve(book)
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Помилка бронювання')
    }
  }

  return (
    <motion.article className="book-card" layout whileHover={{ y: -6 }}>
      <div className="book-card__cover" aria-hidden="true">
        <span className="book-card__cover-mark">ЧИТАЙ</span>
      </div>
      <div className="book-card__content">
        <p className="book-card__genre">{book.genre}</p>
        <h3 className="book-card__title">{book.title}</h3>
        <p className="book-card__author">{book.author}</p>
        <dl className="book-card__details">
          <div>
            <dt>Рік видання</dt>
            <dd>{book.year}</dd>
          </div>
          <div>
            <dt>Доступно примірників</dt>
            <dd>{book.available}</dd>
          </div>
        </dl>
        <Button
          label={
            isReserved
              ? 'На вашій полиці'
              : isAvailable
                ? 'Взяти книгу'
                : 'Немає в наявності'
          }
          onClick={handleClick}
          variant="primary"
          disabled={!isAvailable || isReserved}
        />
      </div>
    </motion.article>
  )
}

export default BookCard
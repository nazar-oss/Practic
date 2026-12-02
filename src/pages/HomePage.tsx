import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import BookCard from '@/components/BookCard/BookCard'
import Button from '@/components/Button/Button'
import Modal from '@/components/Modal/Modal'
import { PageWrapper } from '@/components/PageWrapper'
import { API_BASE_URL, useAuth } from '@/context/AuthContext'
import { useBorrow } from '@/context/BorrowContext'
import type { Book } from '@/types/book'

interface ApiBook {
  id: number
  title: string
  author: string
  publishYear?: number | null
  category?: { name: string } | null
  loans?: { returnedAt: string | null }[]
}

function HomePage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)

  const { user, isAuthenticated } = useAuth()
  const { totalReserved } = useBorrow()

  const fetchBooks = async (search = '') => {
    try {
      const query = search.trim()
        ? `?search=${encodeURIComponent(search.trim())}`
        : ''
      const res = await fetch(`${API_BASE_URL}/books${query}`)
      if (!res.ok) return

      const payload = await res.json()
      const items: ApiBook[] = Array.isArray(payload) ? payload : payload.data || []

      const mapped: Book[] = items.map((b) => {
        const isCurrentlyLoaned = Array.isArray(b.loans)
          ? b.loans.some((l) => l.returnedAt === null)
          : false
        return {
          id: b.id,
          title: b.title,
          author: b.author,
          genre: b.category?.name || 'КАТАЛОГ',
          year: b.publishYear || 2024,
          available: isCurrentlyLoaned ? 0 : 1,
        }
      })
      setBooks(mapped)
    } catch (error) {
      console.error('Помилка завантаження книг з API:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchBooks(searchQuery)
  }, [searchQuery])

  const handleReserveBook = (book: Book) => {
    setSelectedBook(book)
    void fetchBooks(searchQuery)
  }

  return (
    <PageWrapper>
      <main className="catalog-page">
        <header className="catalog-header">
          <Link className="catalog-brand" to="/" aria-label="Електронна бібліотека">
            <span className="catalog-brand__icon" aria-hidden="true">
              е
            </span>
            <span>Книгосвіт</span>
          </Link>

          <div className="catalog-nav">
            {isAuthenticated ? (
              <Link to="/profile" className="nav-pill-btn nav-pill-btn--profile">
                <span>Моя полиця</span>
                <span className="nav-pill-badge">{totalReserved}</span>
                <span className="nav-pill-user">| {user?.fullName}</span>
              </Link>
            ) : (
              <Link to="/login" className="nav-pill-btn nav-pill-btn--login">
                Увійти / Реєстрація
              </Link>
            )}
          </div>
        </header>

        <section className="catalog-hero">
          <div className="catalog-hero__copy">
            <p className="catalog-eyebrow">Знання починаються тут</p>
            <h1>Знайдіть свою наступну улюблену книгу</h1>
            <p className="catalog-hero__description">
              Відкривайте нові історії, досліджуйте каталог і беріть книги на
              особисту полицю у кілька кліків.
            </p>
            <Button
              label="Перейти до каталогу"
              onClick={() =>
                document
                  .getElementById('book-catalog')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            />
          </div>
          <div className="catalog-hero__art" aria-hidden="true">
            <div className="catalog-hero__book catalog-hero__book--back" />
            <div className="catalog-hero__book catalog-hero__book--front">
              <span>
                НОВІ
                <br />
                ІСТОРІЇ
              </span>
            </div>
            <span className="catalog-hero__sparkle">✦</span>
          </div>
        </section>

        <section className="catalog-section" id="book-catalog">
          <div className="catalog-section__heading">
            <div>
              <p className="catalog-eyebrow">База бібліотеки</p>
              <h2>Каталог книг</h2>
            </div>
            <p className="catalog-count">{books.length} книг у каталозі</p>
          </div>
          <label className="catalog-search">
            <span>Пошук за назвою або автором</span>
            <motion.input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Наприклад, «Кобзар»"
              whileFocus={{ scale: 1.01 }}
              transition={{ duration: 0.16 }}
            />
          </label>

          {loading ? (
            <p>Завантаження каталогу...</p>
          ) : (
            <div className="book-grid">
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onReserve={handleReserveBook}
                />
              ))}
            </div>
          )}

          {!loading && books.length === 0 && (
            <p className="catalog-empty" role="status">
              За вашим запитом книг не знайдено.
            </p>
          )}
        </section>

        <footer className="catalog-footer">
          Система управління електронною бібліотекою та каталогом книг
        </footer>

        <Modal
          isOpen={!!selectedBook}
          onClose={() => setSelectedBook(null)}
          title="Книгу додано на полицю"
        >
          <div className="modal-book-info">
            <p className="modal-book-info__title">
              Книгу <strong>«{selectedBook?.title}»</strong> успішно взято!
            </p>
            <p className="modal-book-info__author">Автор: {selectedBook?.author}</p>
          </div>
        </Modal>
      </main>
    </PageWrapper>
  )
}

export default HomePage
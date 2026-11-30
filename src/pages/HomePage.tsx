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

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {isAuthenticated ? (
              <Link
                to="/profile"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.55rem 1.1rem',
                  borderRadius: '999px',
                  backgroundColor: '#064e3b',
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  boxShadow: '0 2px 8px rgba(6, 78, 59, 0.18)',
                  transition: 'opacity 0.2s',
                }}
              >
                <span>Моя полиця</span>
                <span
                  style={{
                    backgroundColor: '#10b981',
                    color: '#022c22',
                    padding: '0.1rem 0.55rem',
                    borderRadius: '999px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  {totalReserved}
                </span>
                <span style={{ opacity: 0.85, fontWeight: 400 }}>
                  | {user?.fullName}
                </span>
              </Link>
            ) : (
              <Link
                to="/login"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.55rem 1.25rem',
                  borderRadius: '999px',
                  backgroundColor: '#064e3b',
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                }}
              >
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
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
              Книгу <strong>«{selectedBook?.title}»</strong> успішно взято!
            </p>
            <p style={{ color: '#666' }}>Автор: {selectedBook?.author}</p>
          </div>
        </Modal>
      </main>
    </PageWrapper>
  )
}

export default HomePage
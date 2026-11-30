import { Link, Navigate } from 'react-router-dom'
import { PageWrapper } from '@/components/PageWrapper'
import { useAuth } from '@/context/AuthContext'
import { useBorrow } from '@/context/BorrowContext'

function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth()
  const { borrowedBooks, removeBorrow } = useBorrow()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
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

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ textAlign: 'right', lineHeight: 1.3 }}>
              <div style={{ fontWeight: 600, color: '#1f2937', fontSize: '0.95rem' }}>
                {user?.fullName}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                {user?.email}
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              style={{
                padding: '0.5rem 1.1rem',
                borderRadius: '999px',
                border: '1px solid #d1d5db',
                backgroundColor: '#ffffff',
                color: '#374151',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Вийти
            </button>
          </div>
        </header>

        <section className="catalog-section">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.5rem',
            }}
          >
            <div>
              <p className="catalog-eyebrow">Особиста полиця читача</p>
              <h1 style={{ margin: 0 }}>Мої книги ({borrowedBooks.length} / 3)</h1>
            </div>

            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.6rem 1.2rem',
                borderRadius: '999px',
                backgroundColor: '#ecfdf5',
                color: '#064e3b',
                border: '1px solid #a7f3d0',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
              }}
            >
              ← Повернутися до каталогу
            </Link>
          </div>

          {borrowedBooks.length > 0 ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '1.25rem',
              }}
            >
              {borrowedBooks.map(({ book, reservedAt }) => (
                <article
                  key={book.id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    padding: '1.35rem',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: 'inline-block',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        color: '#065f46',
                        backgroundColor: '#d1fae5',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '999px',
                        marginBottom: '0.65rem',
                      }}
                    >
                      {book.genre}
                    </span>
                    <h3 style={{ margin: '0 0 0.3rem', fontSize: '1.2rem', color: '#111827' }}>
                      {book.title}
                    </h3>
                    <p style={{ margin: '0 0 0.85rem', color: '#4b5563', fontSize: '0.95rem' }}>
                      {book.author}
                    </p>
                    <div
                      style={{
                        fontSize: '0.82rem',
                        color: '#6b7280',
                        borderTop: '1px solid #f3f4f6',
                        paddingTop: '0.65rem',
                      }}
                    >
                      Дата видачі:{' '}
                      <strong style={{ color: '#374151' }}>
                        {new Date(reservedAt).toLocaleDateString('uk-UA')}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void removeBorrow(book.id)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 1rem',
                      borderRadius: '999px',
                      border: '1px solid #fecaca',
                      backgroundColor: '#fef2f2',
                      color: '#b91c1c',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                    }}
                  >
                    Повернути книгу
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                padding: '2.5rem',
                textAlign: 'center',
                border: '1px dashed #d1d5db',
              }}
            >
              <p className="catalog-empty" style={{ marginBottom: '1rem' }}>
                На вашій полиці поки немає книг.
              </p>
              <Link
                to="/"
                style={{
                  display: 'inline-block',
                  padding: '0.65rem 1.4rem',
                  borderRadius: '999px',
                  backgroundColor: '#064e3b',
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                Обрати книгу в каталозі
              </Link>
            </div>
          )}
        </section>
      </main>
    </PageWrapper>
  )
}

export default ProfilePage
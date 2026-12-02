import { Link, Navigate } from 'react-router-dom'
import { PageWrapper } from '@/components/PageWrapper'
import { useAuth } from '@/context/AuthContext'
import { useBorrow } from '@/context/BorrowContext'
import './AuthPages.css'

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

          <div className="profile-header-actions">
            <div className="profile-user-info">
              <div className="profile-user-info__name">{user?.fullName}</div>
              <div className="profile-user-info__email">{user?.email}</div>
            </div>

            <button type="button" onClick={logout} className="profile-logout-btn">
              Вийти
            </button>
          </div>
        </header>

        <section className="catalog-section">
          <div className="profile-top-bar">
            <div>
              <p className="catalog-eyebrow">Особиста полиця читача</p>
              <h1 className="profile-title">Мої книги ({borrowedBooks.length} / 3)</h1>
            </div>

            <Link to="/" className="profile-back-btn">
              ← Повернутися до каталогу
            </Link>
          </div>

          {borrowedBooks.length > 0 ? (
            <div className="profile-books-grid">
              {borrowedBooks.map(({ book, reservedAt }) => (
                <article key={book.id} className="borrowed-card">
                  <div>
                    <span className="borrowed-card__genre">{book.genre}</span>
                    <h3 className="borrowed-card__title">{book.title}</h3>
                    <p className="borrowed-card__author">{book.author}</p>
                    <div className="borrowed-card__date">
                      Дата видачі:{' '}
                      <strong>
                        {new Date(reservedAt).toLocaleDateString('uk-UA')}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void removeBorrow(book.id)}
                    className="borrowed-card__return-btn"
                  >
                    Повернути книгу
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="profile-empty-box">
              <p className="catalog-empty profile-empty-box__text">
                На вашій полиці поки немає книг.
              </p>
              <Link to="/" className="profile-empty-box__cta">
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
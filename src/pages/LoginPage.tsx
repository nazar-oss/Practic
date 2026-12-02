import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageWrapper } from '@/components/PageWrapper'
import { useAuth } from '@/context/AuthContext'
import './AuthPages.css'

function LoginPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { login, register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isRegisterMode) {
        await register(email, password, fullName)
      } else {
        await login(email, password)
      }
      navigate('/profile')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Сталася помилка')
    } finally {
      setLoading(false)
    }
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
          <span className="catalog-header__caption">Авторизація читача</span>
        </header>

        <section className="catalog-section auth-section">
          <h1>{isRegisterMode ? 'Реєстрація' : 'Вхід у кабінет'}</h1>

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegisterMode && (
              <label className="auth-field">
                <span>Прізвище та ім'я</span>
                <input
                  type="text"
                  required
                  className="auth-field__input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Іван Петренко"
                />
              </label>
            )}

            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                required
                className="auth-field__input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reader@example.com"
              />
            </label>

            <label className="auth-field">
              <span>Пароль (мін. 6 символів)</span>
              <input
                type="password"
                required
                minLength={6}
                className="auth-field__input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
              />
            </label>

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" disabled={loading} className="auth-submit">
              {loading
                ? 'Зачекайте...'
                : isRegisterMode
                  ? 'Зареєструватися'
                  : 'Увійти'}
            </button>
          </form>

          <p className="auth-switch">
            {isRegisterMode ? 'Вже маєте акаунт?' : 'Ще не зареєстровані?'}{' '}
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(!isRegisterMode)
                setError('')
              }}
              className="auth-switch__btn"
            >
              {isRegisterMode ? 'Увійти' : 'Створити акаунт'}
            </button>
          </p>
        </section>
      </main>
    </PageWrapper>
  )
}

export default LoginPage
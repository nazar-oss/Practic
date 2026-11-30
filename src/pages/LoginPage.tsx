import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageWrapper } from '@/components/PageWrapper'
import { useAuth } from '@/context/AuthContext'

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

        <section
          className="catalog-section"
          style={{ maxWidth: '420px', margin: '2rem auto' }}
        >
          <h1>{isRegisterMode ? 'Реєстрація' : 'Вхід у кабінет'}</h1>

          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            {isRegisterMode && (
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <span>Прізвище та ім&apos;я</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Іван Петренко"
                  style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}
                />
              </label>
            )}

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <span>Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reader@example.com"
                style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <span>Пароль (мін. 6 символів)</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc' }}
              />
            </label>

            {error && (
              <p style={{ color: '#c62828', margin: 0, fontSize: '0.9rem' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '0.85rem 1.5rem',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: '#064e3b',
                color: '#fff',
                fontWeight: 600,
                fontSize: '1rem',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading
                ? 'Зачекайте...'
                : isRegisterMode
                  ? 'Зареєструватися'
                  : 'Увійти'}
            </button>

          </form>

          <p style={{ marginTop: '1rem', fontSize: '0.95rem' }}>
            {isRegisterMode ? 'Вже маєте акаунт?' : 'Ще не зареєстровані?'}{' '}
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(!isRegisterMode)
                setError('')
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#1d4ed8',
                textDecoration: 'underline',
                cursor: 'pointer',
                padding: 0,
              }}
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
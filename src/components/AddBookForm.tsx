import React, { useState, useEffect } from 'react';
import { API_BASE_URL, useAuth } from '@/context/AuthContext';
import './AddBookForm.css';

interface Category {
  id: number;
  name: string;
}

interface FormErrors {
  title?: string;
  author?: string;
  isbn?: string;
  publishYear?: string;
  categoryId?: string;
}

export const AddBookForm: React.FC = () => {
  const { token } = useAuth();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [publishYear, setPublishYear] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/categories`);
        if (res.ok) {
          const data: Category[] = await res.json();
          setCategories(data);
          if (data.length > 0) {
            setCategoryId(String(data[0].id));
          }
        }
      } catch {
        setStatusMessage({
          type: 'error',
          text: 'Не вдалося завантажити категорії із сервера.',
        });
      }
    };
    void fetchCategories();
  }, []);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!title.trim() || title.trim().length < 2) {
      newErrors.title = 'Введіть назву книги (мінімум 2 символи).';
    }
    if (!author.trim() || author.trim().length < 3) {
      newErrors.author = 'Введіть ПІБ автора (мінімум 3 символи).';
    }
    if (!isbn.trim() || !/^[0-9-]{10,17}$/.test(isbn.trim())) {
      newErrors.isbn = 'Введіть коректний ISBN (10–17 цифр або дефісів).';
    }
    if (publishYear.trim() !== '') {
      const year = Number(publishYear);
      if (isNaN(year) || year < 1000 || year > new Date().getFullYear()) {
        newErrors.publishYear = 'Вкажіть коректний рік видання.';
      }
    }
    if (!categoryId) {
      newErrors.categoryId = 'Оберіть категорію.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/books`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          isbn: isbn.trim(),
          publishYear: publishYear.trim() ? Number(publishYear) : null,
          categoryId: Number(categoryId),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatusMessage({
          type: 'error',
          text: data.error || 'Помилка при збереженні книги на сервері.',
        });
        return;
      }

      setStatusMessage({
        type: 'success',
        text: `Книгу «${data.title}» (ID: ${data.id}, категорія: ${data.categoryName}) успішно додано!`,
      });
      setTitle('');
      setAuthor('');
      setIsbn('');
      setPublishYear('');
      setErrors({});
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Не вдалося з’єднатися із сервером. Перевірте, чи запущено бекенд.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-book-card">
      <h2 className="add-book-card__title">Додавання нової книги («eКнигосвіт»)</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="add-book-field">
          <label className="add-book-field__label">Назва книги *</label>
          <input
            type="text"
            name="title"
            className="add-book-field__input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Наприклад: Тіні забутих предків"
          />
          {errors.title && <div className="add-book-field__error">{errors.title}</div>}
        </div>

        <div className="add-book-field">
          <label className="add-book-field__label">Автор *</label>
          <input
            type="text"
            name="author"
            className="add-book-field__input"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Наприклад: Михайло Коцюбинський"
          />
          {errors.author && <div className="add-book-field__error">{errors.author}</div>}
        </div>

        <div className="add-book-field">
          <label className="add-book-field__label">ISBN *</label>
          <input
            type="text"
            name="isbn"
            className="add-book-field__input"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
            placeholder="978-966-03-8913-7"
          />
          {errors.isbn && <div className="add-book-field__error">{errors.isbn}</div>}
        </div>

        <div className="add-book-field">
          <label className="add-book-field__label">Рік видання</label>
          <input
            type="number"
            name="publishYear"
            className="add-book-field__input"
            value={publishYear}
            onChange={(e) => setPublishYear(e.target.value)}
            placeholder="1911"
          />
          {errors.publishYear && (
            <div className="add-book-field__error">{errors.publishYear}</div>
          )}
        </div>

        <div className="add-book-field add-book-field--last">
          <label className="add-book-field__label">Категорія *</label>
          <select
            name="categoryId"
            className="add-book-field__input"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {categories.length === 0 ? (
              <option value="">Завантаження категорій...</option>
            ) : (
              categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))
            )}
          </select>
          {errors.categoryId && (
            <div className="add-book-field__error">{errors.categoryId}</div>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="add-book-submit"
        >
          {isSubmitting ? 'Надсилання...' : 'Надіслати'}
        </button>
      </form>

      {statusMessage && (
        <div
          className={`add-book-status add-book-status--${statusMessage.type}`}
        >
          {statusMessage.text}
        </div>
      )}
    </div>
  );
};
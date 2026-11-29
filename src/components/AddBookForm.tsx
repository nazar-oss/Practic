import React, { useState, useEffect } from 'react';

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
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [publishYear, setPublishYear] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/categories');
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
    fetchCategories();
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
      const response = await fetch('http://localhost:5000/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
    <div style={{ maxWidth: '480px', margin: '24px auto', padding: '20px', border: '1px solid #d0d7de', borderRadius: '8px' }}>
      <h2>Додавання нової книги («eКнигосвіт»)</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ marginBottom: '12px' }}>
          <label>Назва книги *</label>
          <input
            type="text"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Наприклад: Тіні забутих предків"
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
          {errors.title && <div style={{ color: '#cf222e', fontSize: '13px' }}>{errors.title}</div>}
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label>Автор *</label>
          <input
            type="text"
            name="author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Наприклад: Михайло Коцюбинський"
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
          {errors.author && <div style={{ color: '#cf222e', fontSize: '13px' }}>{errors.author}</div>}
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label>ISBN *</label>
          <input
            type="text"
            name="isbn"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
            placeholder="978-966-03-8913-7"
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
          {errors.isbn && <div style={{ color: '#cf222e', fontSize: '13px' }}>{errors.isbn}</div>}
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label>Рік видання</label>
          <input
            type="number"
            name="publishYear"
            value={publishYear}
            onChange={(e) => setPublishYear(e.target.value)}
            placeholder="1911"
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
          />
          {errors.publishYear && <div style={{ color: '#cf222e', fontSize: '13px' }}>{errors.publishYear}</div>}
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label>Категорія *</label>
          <select
            name="categoryId"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            style={{ width: '100%', padding: '8px', marginTop: '4px' }}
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
          {errors.categoryId && <div style={{ color: '#cf222e', fontSize: '13px' }}>{errors.categoryId}</div>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          style={{ padding: '10px 18px', backgroundColor: '#1f6feb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          {isSubmitting ? 'Надсилання...' : 'Надіслати'}
        </button>
      </form>

      {statusMessage && (
        <div
          style={{
            marginTop: '16px',
            padding: '10px',
            borderRadius: '6px',
            backgroundColor: statusMessage.type === 'success' ? '#dafbe1' : '#ffebe9',
            color: statusMessage.type === 'success' ? '#116329' : '#cf222e',
          }}
        >
          {statusMessage.text}
        </div>
      )}
    </div>
  );
};
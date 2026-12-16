import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="state">
          <h1>Сторінку не знайдено</h1>
          <p>Схоже, такої адреси не існує.</p>
          <Link className="button" to="/">
            На головну
          </Link>
        </div>
      </div>
    </section>
  );
}

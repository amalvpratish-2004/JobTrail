import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found – JobTrail';
  }, []);

  return (
    <section className="auth-card">
      <h1>Page not found</h1>
      <p className="muted">The page you’re looking for doesn’t exist.</p>
      <Link className="button" to="/">Go to JobTrail</Link>
    </section>
  );
}

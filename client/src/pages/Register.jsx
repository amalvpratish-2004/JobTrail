import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { extractServerErrors, validateEmail, validatePassword } from './formUtils';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    document.title = 'Create account – JobTrail';
  }, []);

  function validate() {
    const next = {};
    const name = values.name.trim();
    if (name.length < 2 || name.length > 50) {
      next.name = 'Name must be between 2 and 50 characters.';
    }
    if (!values.email.trim()) next.email = 'Email is required.';
    else if (!validateEmail(values.email)) next.email = 'Enter a valid email address.';
    Object.assign(next, validatePassword(values.password));
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      toast.success('Your account is ready.');
      navigate('/', { replace: true });
    } catch (error) {
      const serverError = extractServerErrors(error);
      setErrors(serverError.fields);
      toast.error(serverError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
  }

  return (
    <AuthLayout>
      <section className="auth-card">
        <h1>Create your account</h1>
        <p className="muted">Track every application in one place.</p>
        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              type="text"
              autoFocus
              autoComplete="name"
              value={values.name}
              onChange={(event) => update('name', event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && <p className="field-error" id="name-error">{errors.name}</p>}
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => update('email', event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && <p className="field-error" id="email-error">{errors.email}</p>}
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrap">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={values.password}
                onChange={(event) => update('password', event.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'password-hint password-error' : 'password-hint'}
              />
              <button
                className="password-visibility"
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className="field-hint" id="password-hint">Use at least 8 characters, with a letter and a number.</p>
            {errors.password && <p className="field-error" id="password-error">{errors.password}</p>}
          </div>
          {errors.form && <p className="form-error" role="alert">{errors.form}</p>}
          <button className="button auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <p className="form-link">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </AuthLayout>
  );
}

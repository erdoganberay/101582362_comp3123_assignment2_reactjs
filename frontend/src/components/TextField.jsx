// Labelled input with a Bootstrap error message, linked for screen readers.
export default function TextField({ label, name, error, type = 'text', ...inputProps }) {
  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        className={`form-control ${error ? 'is-invalid' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        {...inputProps}
      />
      {error && <div id={`${name}-error`} className="invalid-feedback">{error}</div>}
    </div>
  )
}

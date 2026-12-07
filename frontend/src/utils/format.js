// timeZone UTC: dates are stored as midnight UTC, so Toronto would show the day before
export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })

export const formatSalary = (value) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(value)

// For <input type="date"> in the edit form
export const toInputDate = (value) => value.slice(0, 10)

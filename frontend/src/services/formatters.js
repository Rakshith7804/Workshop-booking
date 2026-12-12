export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    : '';

export const pluralSeats = (count) => (count === 1 ? '1 seat' : `${count} seats`);
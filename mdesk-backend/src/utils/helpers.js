const r2 = n => Math.round(n * 100) / 100;
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
const formatDate = d => d.split('-').reverse().join('/');

module.exports = { r2, today, addDays, formatDate };

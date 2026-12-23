export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num);
}

export function getDiscountedPrice(price, discountPercentage = 0) {
  const discount = (price * discountPercentage) / 100;
  return Math.round((Math.max(0, price - discount) + Number.EPSILON) * 100) / 100;
}

export function formatCategory(category) {
  if (!category) return '';
  return category
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

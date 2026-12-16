const ALLOWED_FIELDS = ['description', 'amount', 'category', 'date'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(dateStr) {
  if (!DATE_REGEX.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function validateExpense(payload, { partial = false } = {}) {
  const errors = [];
  const cleanData = {};

  if (payload.description !== undefined) {
    if (typeof payload.description !== 'string' || payload.description.trim() === '') {
      errors.push('description must be a non-empty string');
    } else {
      cleanData.description = payload.description.trim();
    }
  } else if (!partial) {
    errors.push('description is required');
  }

  if (payload.amount !== undefined) {
    if (typeof payload.amount !== 'number' || Number.isNaN(payload.amount) || payload.amount <= 0) {
      errors.push('amount must be a number greater than 0');
    } else {
      cleanData.amount = payload.amount;
    }
  } else if (!partial) {
    errors.push('amount is required');
  }

  if (payload.category !== undefined) {
    if (typeof payload.category !== 'string' || payload.category.trim() === '') {
      errors.push('category must be a non-empty string');
    } else {
      cleanData.category = payload.category.trim();
    }
  } else if (!partial) {
    errors.push('category is required');
  }

  if (payload.date !== undefined) {
    if (typeof payload.date !== 'string' || !isValidCalendarDate(payload.date)) {
      errors.push('date must be a valid date in YYYY-MM-DD format');
    } else {
      cleanData.date = payload.date;
    }
  } else if (!partial) {
    errors.push('date is required');
  }

  for (const key of Object.keys(payload)) {
    if (!ALLOWED_FIELDS.includes(key)) {
      continue;
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: cleanData,
  };
}
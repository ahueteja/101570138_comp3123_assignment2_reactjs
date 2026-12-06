// Keep ownership in every search, even when no filters are supplied.
function employeeSearch(query, userId) {
  const filter = { user: userId };
  const errors = [];

  for (const key of Object.keys(query)) {
    if (!['department', 'position'].includes(key)) {
      errors.push(`${key} is not an allowed search parameter`);
    }
  }

  for (const key of ['department', 'position']) {
    if (query[key] === undefined) continue;
    if (typeof query[key] !== 'string' || !query[key].trim() || query[key].length > 100) {
      errors.push(`${key} must be a nonempty string (max 100 characters)`);
      continue;
    }
    // Treat punctuation as literal text rather than executable regex syntax.
    const literal = query[key].trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter[key] = { $regex: literal, $options: 'i' };
  }

  return { filter, errors };
}

module.exports = employeeSearch;

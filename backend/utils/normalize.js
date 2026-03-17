function normalizeString(value) {
  if (typeof value !== 'string') return '';
  return value.trim().toLowerCase();
}

function normalizeSkills(skills) {
  if (!Array.isArray(skills)) return [];
  return skills
    .map((s) => normalizeString(s))
    .filter((s) => s.length > 0);
}

module.exports = {
  normalizeString,
  normalizeSkills,
};

/**
 * Escapes special RegExp characters in user-supplied search strings.
 */
const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default escapeRegex;

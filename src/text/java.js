// Small pieces of Java's own text handling, so the port answers exactly as the Java app does.

/** Java's Character.isWhitespace: Unicode spaces except the no-break ones, plus tabs and line breaks. */
export function isJavaWhitespace(ch) {
  if (ch === ' ' || ch === ' ' || ch === ' ') return false;
  return /[\t\n\u000B\f\r\u001C-\u001F]/.test(ch) || /[\p{Zs}\p{Zl}\p{Zp}]/u.test(ch);
}

/** Java's String.strip(): whitespace (as above) removed from both ends. */
export function strip(s) {
  if (s == null) return '';
  const chars = [...s];
  let a = 0, b = chars.length;
  while (a < b && isJavaWhitespace(chars[a])) a++;
  while (b > a && isJavaWhitespace(chars[b - 1])) b--;
  return chars.slice(a, b).join('');
}

/** Java's \s in a regular expression: ASCII whitespace only. */
export const JAVA_SPACE = /[ \t\n\u000B\f\r]/g;

/** Java's String.split(regex) with no limit: empty strings at the end are dropped. */
export function splitDroppingTrailing(s, separator) {
  const parts = s.split(separator);
  while (parts.length > 1 && parts[parts.length - 1] === '') parts.pop();
  return parts;
}

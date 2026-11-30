/**
 * Workflow commands are lines on standard output, so text from the code being checked
 * has to be escaped, or a value with a line break in it could write a command of its own.
 */
const escapeData = (text: string) => text.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');

const escapeProperty = (text: string) => escapeData(text).replace(/:/g, '%3A').replace(/,/g, '%2C');

export type Level = 'error' | 'warning' | 'notice';

/** A line that GitHub shows as an annotation. */
export function annotation(
  level: Level,
  message: string,
  place: { file?: string; line?: number; endLine?: number; title?: string } = {},
): string {
  const properties = Object.entries(place)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => `${name}=${escapeProperty(String(value))}`)
    .join(',');
  return `::${level}${properties ? ` ${properties}` : ''}::${escapeData(message)}`;
}

/** Text as it is inside a Markdown table cell, whatever it holds. */
export function cell(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/[\\`*_{}[\]()#+!|~@]/g, (character) => `&#${character.charCodeAt(0)};`);
}

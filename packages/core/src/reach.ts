import { readFileSync } from 'node:fs';
import { extname } from 'node:path';

/**
 * Pages the system's tokens can't reach: an email template, written as HTML or with an email library's components, and an HTML page that loads no stylesheet and uses no
 * custom property. A value written there by hand isn't straying from the system, because the system isn't there to
 * use. On projects it hadn't seen, readers judged every finding in pages like these false: HydroNext's mail layout
 * and its stand-alone error page (accuracy/README.md, unseen12).
 */

/** Templates and pages written as HTML, where an email or a page of its own is. */
const PAGES = new Set(['.html', '.htm', '.njk', '.hbs', '.handlebars', '.ejs', '.jinja', '.jinja2', '.j2', '.twig', '.liquid', '.mustache', '.mjml']);
/** Code that can hold a template written in JSX. */
const SCRIPTS = new Set(['.tsx', '.jsx', '.ts', '.js', '.mjs', '.cjs']);
/**
 * An import from a library that renders email from components: React Email (`@react-email/components`), JSX Email and
 * MJML's React bindings. itskai.me's and the Registry's emails are written this way (accuracy/README.md, unseen14).
 */
const EMAIL_LIBRARY = /\bfrom\s*['"](?:@react-email\/[\w-]+|react-email|jsx-email|@jsx-email\/[\w-]+|(?:@[\w-]+\/)?mjml-react)['"]|\brequire\(\s*['"](?:@react-email\/[\w-]+|jsx-email|(?:@[\w-]+\/)?mjml-react)['"]/;
/** `mail.html`, `user_register_mail.html`, `emails/welcome.hbs`: a word of the path that says it's an email. */
const EMAIL = /(?:^|[/\\._-])e-?mails?(?=$|[/\\._-])|(?:^|[/\\._-])mails?(?=$|[/\\._-])/i;

/** Why a file's styles are outside the system's reach, or undefined when they aren't. */
export function outsideReach(file: string, text: string): string | undefined {
  const extension = extname(file).toLowerCase();
  if (SCRIPTS.has(extension)) {
    return EMAIL_LIBRARY.test(text) ? "This is an email template, and mail clients don't read custom properties, so no token can be used here" : undefined;
  }
  if (!PAGES.has(extension)) return undefined;
  // The file's name and its folder's, not the whole path, which may have a project called `mail` in it.
  const path = file.slice(0, file.length - extension.length).split(/[/\\]/).slice(-2).join('/');
  if (extension === '.mjml' || /<mj-(?:body|section)\b/.test(text) || EMAIL.test(path)) {
    return "This is an email template, and mail clients don't read custom properties, so no token can be used here";
  }
  const page = /<!doctype html|<html[\s>]/i.test(text);
  const loads = /<link\b[^>]*\bstylesheet\b|@import\b|\{%-?\s*(?:extends|include)\b|\{\{>/i.test(text);
  if (!page || loads) return undefined;
  if (!text.includes('var(--')) {
    return "This page loads no stylesheet and uses no custom property, so the system's tokens don't reach it";
  }
  if (ownPropertiesOnly(text)) {
    return "This page loads no stylesheet and declares every custom property it uses, so the system's tokens don't reach it";
  }
  return undefined;
}

/**
 * Whether every custom property the page reads is one it declares itself, like a splash screen with a `:root` of its
 * own (FitGirl Repacks Manager's `public/loading.html`, accuracy/README.md, unseen13). A script may set one too, so a
 * page that writes `setProperty` isn't taken as on its own.
 */
function ownPropertiesOnly(text: string): boolean {
  if (/\.setProperty\s*\(\s*['"`]--/.test(text)) return false;
  const declared = new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
  const used = [...text.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]);
  return used.length > 0 && used.every((name) => declared.has(name));
}

/** The files among these whose styles are outside the system's reach, with why. */
export function unreached(files: Iterable<string>): Map<string, string> {
  const found = new Map<string, string>();
  for (const file of new Set(files)) {
    const extension = extname(file).toLowerCase();
    if (!PAGES.has(extension) && !SCRIPTS.has(extension)) continue;
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    const why = outsideReach(file, text);
    if (why) found.set(file, why);
  }
  return found;
}

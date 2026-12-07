// Pages the system's tokens can't reach, whose findings are set aside: HydroNext's mail layout and its stand-alone
// error page, from the twelfth unseen round.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check } from '../src/index.js';
import { outsideReach } from '../src/reach.js';

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'offplumb-reach-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe('a page out of the system’s reach', () => {
  it('is an email template, by its name or its folder’s', () => {
    expect(outsideReach('/app/templates/layout/mail.html', '<style>body { font-size: 14px }</style>')).toMatch(/email/);
    expect(outsideReach('/app/emails/welcome.hbs', '<p style="padding: 16px">Hi</p>')).toMatch(/email/);
    expect(outsideReach('/app/templates/user_register_mail.html', '{% extends "layout/mail.html" %}')).toMatch(/email/);
  });

  it('is a page that loads no stylesheet and uses no custom property', () => {
    const page = '<!DOCTYPE html>\n<html><head><style>body { padding-top: 100px }</style></head><body></body></html>';
    expect(outsideReach('/app/templates/bsod.html', page)).toMatch(/loads no stylesheet/);
  });

  it('is a page that loads no stylesheet and declares every custom property it uses', () => {
    // FitGirl Repacks Manager's Electron splash, from the thirteenth unseen round.
    const splash = '<!doctype html>\n<html><head><style>\n:root { --bg: #08090a; --primary: #4dabf7 }\nbody { background-color: var(--bg); font-size: 18px }\n.bar { background: var(--primary, #4dabf7) }\n</style></head><body></body></html>';
    expect(outsideReach('/app/public/loading.html', splash)).toMatch(/declares every custom property/);
  });

  it('isn’t a page that reads a custom property it doesn’t declare, or that a script may set', () => {
    const half = '<!doctype html><html><head><style>:root { --bg: #000 } body { background: var(--bg); color: var(--text) }</style></head></html>';
    expect(outsideReach('/app/half.html', half)).toBeUndefined();
    const scripted = `<!doctype html><html><head><style>:root { --bg: #000 } body { background: var(--bg) }</style><script>document.body.style.setProperty('--bg', theme.bg)</script></head></html>`;
    expect(outsideReach('/app/scripted.html', scripted)).toBeUndefined();
  });

  it('isn’t a page that links a stylesheet, extends a layout or reads a token', () => {
    expect(outsideReach('/app/index.html', '<!doctype html><html><head><link rel="stylesheet" href="/app.css"></head></html>')).toBeUndefined();
    expect(outsideReach('/app/about.html', '{% extends "layout/basic.html" %}<div style="padding: 16px"></div>')).toBeUndefined();
    expect(outsideReach('/app/plain.html', '<!doctype html><html><body style="color: var(--text)"></body></html>')).toBeUndefined();
  });

  it('is a component built with an email library', () => {
    // itskai.me's and the Registry's emails, from the fourteenth unseen round.
    const email = "import { Heading, Link, Text, Hr, Section } from '@react-email/components';\nexport const Details = () => <Text style={{ fontSize: '14px', color: '#78350f' }} />;";
    expect(outsideReach('/app/emails/_components/ProductDetails.tsx', email)).toMatch(/email/);
    expect(outsideReach('/app/components/EmailLayout.tsx', 'import {\n  Body,\n  Section,\n} from "@react-email/components";')).toMatch(/email/);
    expect(outsideReach('/app/mail/Welcome.jsx', "import { Html } from 'jsx-email';")).toMatch(/email/);
    expect(outsideReach('/app/mail/Welcome.tsx', "import { Mjml, MjmlBody } from '@faire/mjml-react';")).toMatch(/email/);
  });

  it('isn’t code that only names an email library, or another component', () => {
    expect(outsideReach('/app/src/Settings.tsx', "// Emails are sent with @react-email/components\nexport const S = () => <div style={{ padding: 16 }} />;")).toBeUndefined();
    expect(outsideReach('/app/src/Card.tsx', "import { Card } from '@mantine/core';")).toBeUndefined();
  });

  it('isn’t an app’s own code about mail, only a template', () => {
    expect(outsideReach('/app/src/mail/Inbox.tsx', '<div style={{ padding: 16 }} />')).toBeUndefined();
    expect(outsideReach('/app/mailbox/list.html', '<div style="padding: 16px"></div>')).toBeUndefined();
  });
});

describe('the check, on a page out of reach', () => {
  it('sets its findings aside, kept for --strict and saying why', () => {
    const root = project({
      'package.json': JSON.stringify({ name: 'app', private: true }),
      'src/tokens.css': ':root { --text: #334155 }',
      'templates/mail.html': '<div style="color: #334155">Welcome</div>',
      'templates/page.html': '{% extends "base.html" %}<div style="color: #334155">Welcome</div>',
    });
    const config = {
      root,
      css: [join(root, 'src/tokens.css')],
      themes: [{ name: 'light', selector: ':root' }],
      styles: [join(root, 'templates')],
    };
    const file = (finding: { file: string }) => finding.file.split(/[/\\]/).at(-1);
    expect(check(config).findings.map(file)).toEqual(['page.html']);
    const strict = check(config, { strict: true }).findings.filter((finding) => file(finding) === 'mail.html');
    expect(strict.length).toBeGreaterThan(0);
    expect(strict.every((finding) => finding.severity === 'warning' && /email template/.test(finding.message))).toBe(true);
  });
});

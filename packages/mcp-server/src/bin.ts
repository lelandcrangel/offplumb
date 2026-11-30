#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './index.js';

const HELP = `offplumb-mcp — an MCP server for checking UI against its design system

Usage:
  offplumb-mcp [--config <file>]

Options:
  --config <file>  Config file (default: offplumb.config.json here or above)
  --help           Show this message

It speaks MCP over standard input and output, so a coding agent starts it.
`;

const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log(HELP);
} else {
  const at = args.indexOf('--config');
  const config = at === -1 ? undefined : args[at + 1];
  const unknown = args.find((arg, index) => index !== at && index !== at + 1);
  if ((at !== -1 && !config) || (at === -1 ? args.length > 0 : unknown)) {
    console.error(HELP);
    process.exitCode = 2;
  } else {
    // Standard output belongs to the protocol, so anything said goes to standard error.
    await createServer({ config }).connect(new StdioServerTransport());
  }
}

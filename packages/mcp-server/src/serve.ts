import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './index.js';

const help = (command: string) => `${command} — an MCP server for checking UI against its design system

Usage:
  ${command} [--config <file>]

Options:
  --config <file>  Config file (default: offplumb.config.json here or above)
  --help           Show this message

It speaks MCP over standard input and output, so a coding agent starts it.
`;

/** Runs the server over standard input and output. `command` is what it was called as. */
export async function serve(args: string[], command: string): Promise<void> {
  if (args.includes('--help')) {
    console.log(help(command));
    return;
  }
  const at = args.indexOf('--config');
  const config = at === -1 ? undefined : args[at + 1];
  const unknown = args.find((arg, index) => index !== at && index !== at + 1);
  if ((at !== -1 && !config) || (at === -1 ? args.length > 0 : unknown)) {
    console.error(help(command));
    process.exitCode = 2;
    return;
  }
  // Standard output belongs to the protocol, so anything said goes to standard error.
  await createServer({ config }).connect(new StdioServerTransport());
}

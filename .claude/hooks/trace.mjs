// Appends every tool call to accuracy/trace.log: time, agent, tool, target. It is written by the harness,
// not by the agents, so it's a record of what they did rather than their own account of it.
// It never blocks anything. accuracy/trace.log is gitignored, and the guard keeps everyone's tools off it.
// An agent run from scripts/agent.sh in a clone of its own gets OFFPLUMB_TRACE, the repository's log, so there is one
// trace for every agent; a process can't change the environment its hooks run in.
import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
} catch {}
const tool = input.tool_name ?? '?';
const t = input.tool_input ?? {};
const target =
  t.file_path ?? t.notebook_path ?? t.command ?? (t.pattern ? `${t.pattern} in ${t.path ?? '.'}` : null) ??
  (t.subagent_type || t.description ? `${t.subagent_type ?? ''}: ${t.description ?? ''}` : null) ??
  t.url ?? t.query ?? JSON.stringify(t).slice(0, 200);
const agent = input.agent_type ?? (input.agent_id ? `agent ${input.agent_id}` : 'main');
const line = [new Date().toISOString(), agent, (input.session_id ?? '').slice(0, 8), tool, String(target).replace(/\s+/g, ' ').slice(0, 300)].join('\t');
try {
  appendFileSync(process.env.OFFPLUMB_TRACE || join(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), 'accuracy', 'trace.log'), `${line}\n`);
} catch {}

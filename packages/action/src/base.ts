import { execFileSync } from 'node:child_process';

export interface Event {
  name: string;
  /** The commit the run is for. */
  sha: string;
  ref: string;
  /** The branch a pull request goes into. */
  baseRef: string;
  payload: { before?: string; pull_request?: { base?: { sha?: string } }; merge_group?: { base_sha?: string } };
}

/** What to compare with, or undefined to check everything. */
export function chooseBase(given: string, event: Event, directory: string): string | undefined {
  if (given === 'none') return undefined;
  if (given) return given;

  const resolves = (commit: string) => {
    try {
      const args = ['-C', directory, 'rev-parse', '--verify', '--quiet', '--end-of-options', `${commit}^{commit}`];
      return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {
      return undefined;
    }
  };

  if (event.baseRef) {
    // The default checkout of a pull request is a merge, whose first parent is the base. That
    // needs two commits of history rather than all of it.
    const isMerge = /^refs\/pull\/\d+\/merge$/.test(event.ref) && resolves('HEAD') === event.sha;
    if (isMerge && resolves('HEAD^2') && resolves('HEAD^1')) return 'HEAD^1';
    const branch = `origin/${event.baseRef}`;
    if (resolves(branch)) return branch;
    const sha = event.payload.pull_request?.base?.sha;
    if (sha && resolves(sha)) return sha;
    throw new Error(
      `The base of this pull request, ${event.baseRef}, isn't in this checkout. ` +
        `Give actions/checkout "fetch-depth: 2", or 0 for the whole history.`,
    );
  }
  const before = event.payload.merge_group?.base_sha ?? event.payload.before;
  // A branch's first push has only zeros before it, which is no commit.
  return before && resolves(before) ? before : undefined;
}

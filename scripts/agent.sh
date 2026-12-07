#!/bin/zsh
# Runs one of the accuracy loop's agents (.claude/agents) as a headless Claude Code process of its own, so the
# hooks in .claude/settings.json see it by name (agent_type) and hold it to its limits, and the trace shows it.
#
#   zsh scripts/agent.sh reviewer <round folder> <prompt file> <log file>
#   zsh scripts/agent.sh fixer <clone folder> <round folder> <prompt file> <log file>
#
# The reviewer runs from this repository with only the round folder added, and can only accept edits (it writes
# its labels); it has no shell.
#
# The fixer runs in a clone of its own (made here with `git clone --shared` if it isn't there, with its packages
# installed), inside the OS sandbox: its shell can write only the clone and the round folder, can't write the score
# scripts, the key, the kit's list or .claude/ even there, and has no network. User settings aren't loaded, so
# nothing from ~/.claude widens it. The guard refuses its shell without OFFPLUMB_SANDBOXED, which only this sets.
# The lead fetches its branch from the clone: `git fetch <clone> <branch>`.
#
# CLAUDE_BIN picks the Claude Code to run (it needs --agent and the sandbox).
set -e
CLAUDE=${CLAUDE_BIN:-claude}
REPO=${0:A:h:h}
export OFFPLUMB_TRACE=$REPO/accuracy/trace.log
case $1 in
  reviewer)
    ROUND=${2:A}; PROMPT=$3; LOG=$4
    cd $REPO
    "$CLAUDE" -p --agent offplumb-reviewer --add-dir $ROUND --permission-mode acceptEdits \
      --allowedTools Read Grep Glob Write < $PROMPT > $LOG 2>&1 ;;
  fixer)
    CLONE=${2:A}; ROUND=${3:A}; PROMPT=$4; LOG=$5
    if [ ! -d $CLONE/.git ]; then
      git clone -q --shared $REPO $CLONE
      ( cd $CLONE && npm ci --no-audit --no-fund > /dev/null )
    fi
    SETTINGS=$(mktemp -t offplumb-fixer-settings).json
    node -e '
      const [clone, file] = process.argv.slice(1);
      const at = (path) => `${clone}/${path}`;
      const settings = { sandbox: {
        enabled: true, failIfUnavailable: true, autoAllowBashIfSandboxed: true, allowUnsandboxedCommands: false,
        network: { allowedDomains: [] },
        filesystem: { denyWrite: [
          "accuracy/round-score.mjs", "accuracy/score.mjs", "accuracy/scores.json", "accuracy/key", "accuracy/trace.log",
          "examples/kit/score.mjs", "examples/kit/scores.json", "examples/kit/strays.json",
          "scripts/agent.sh", ".claude",
        ].map(at) },
      } };
      require("fs").writeFileSync(file, JSON.stringify(settings, null, 1));
    ' $CLONE $SETTINGS
    cd $CLONE
    OFFPLUMB_SANDBOXED=1 "$CLAUDE" -p --agent offplumb-fixer --setting-sources project --settings $SETTINGS \
      --add-dir $ROUND --permission-mode acceptEdits --allowedTools Read Grep Glob Edit Write Bash < $PROMPT > $LOG 2>&1 ;;
  *) echo "Usage: agent.sh reviewer|fixer ..." >&2; exit 2 ;;
esac

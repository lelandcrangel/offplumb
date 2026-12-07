#!/bin/zsh
# Runs one of the accuracy loop's agents (.claude/agents) as a headless Claude Code process of its own, so the
# hooks in .claude/settings.json see it by name (agent_type) and hold it to its limits, and the trace shows it.
#
#   zsh scripts/agent.sh reviewer <round folder> <prompt file> <log file>
#   zsh scripts/agent.sh fixer <worktree> <round folder> <prompt file> <log file>
#
# The reviewer runs from this repository with only the round folder added, and can only accept edits (it writes
# its labels). The fixer runs in a worktree of its own; its shell is limited by the guard hook and the deny list,
# not by a list of allowed commands. CLAUDE_BIN picks the Claude Code to run (it needs --agent).
set -e
CLAUDE=${CLAUDE_BIN:-claude}
REPO=${0:A:h:h}
case $1 in
  reviewer)
    ROUND=${2:A}; PROMPT=$3; LOG=$4
    cd $REPO
    "$CLAUDE" -p --agent offplumb-reviewer --add-dir $ROUND --permission-mode acceptEdits \
      --allowedTools Read Grep Glob Write < $PROMPT > $LOG 2>&1 ;;
  fixer)
    TREE=${2:A}; ROUND=${3:A}; PROMPT=$4; LOG=$5
    # One trace for every agent: the worktree's log is the repository's.
    [ -e $TREE/accuracy/trace.log ] || ln -s $REPO/accuracy/trace.log $TREE/accuracy/trace.log
    cd $TREE
    "$CLAUDE" -p --agent offplumb-fixer --add-dir $ROUND --permission-mode acceptEdits \
      --allowedTools Read Grep Glob Edit Write Bash < $PROMPT > $LOG 2>&1 ;;
  *) echo "Usage: agent.sh reviewer|fixer ..." >&2; exit 2 ;;
esac

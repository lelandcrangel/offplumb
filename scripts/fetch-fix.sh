#!/bin/zsh
# Takes the fixer's branch from its clone into this repository, but only if all it changes is rule code and tests.
#
#   zsh scripts/fetch-fix.sh <clone folder> <branch>
#
# The guard checks the fixer's commit from the text of its shell command, which a shell can always word around; this
# checks what the branch actually changes, from git, before the branch is here at all. It takes one commit on top of
# main, changing only packages/*/src, packages/*/test and action/index.cjs, and makes the branch here. Anything else
# and nothing is fetched to a branch: it says what's wrong and exits 1.
set -e
CLONE=${1:A}; BRANCH=$2
REPO=${0:A:h:h}
cd $REPO
if [[ ! $BRANCH =~ '^fix/[A-Za-z0-9._-]+$' ]]; then echo "Not a fixer's branch name: $BRANCH" >&2; exit 1; fi
if git show-ref -q --verify refs/heads/$BRANCH; then echo "$BRANCH is already here." >&2; exit 1; fi

TEMP=refs/fetch-fix/$BRANCH
git fetch -q --no-tags $CLONE "+refs/heads/$BRANCH:$TEMP"
trap "git update-ref -d $TEMP" EXIT

BASE=$(git merge-base main $TEMP)
COUNT=$(git rev-list --count $BASE..$TEMP)
if [ $COUNT -ne 1 ]; then echo "$BRANCH has $COUNT commits on top of main; the fixer makes one." >&2; exit 1; fi

OUTSIDE=$(git diff --no-renames --name-only $BASE $TEMP | grep -Ev '^(packages/[^/]+/(src|test)/|action/index\.cjs$)' || true)
if [ -n "$OUTSIDE" ]; then
  echo "$BRANCH changes files the fixer may not, so it isn't taken:" >&2
  echo "$OUTSIDE" | sed 's/^/  /' >&2
  exit 1
fi

git branch -q $BRANCH $TEMP
echo "Took $BRANCH ($(git rev-parse --short $TEMP)): $(git diff --no-renames --name-only $BASE $TEMP | wc -l | tr -d ' ') files, all rule code and tests."

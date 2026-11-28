#!/bin/sh
# TaskCompleted hook: a task can only be marked complete when the test suite passes.
# Exit code 2 blocks the completion and sends the message below back to the teammate.
cat > /dev/null                       # the hook's JSON input (not needed here)
[ -d tests ] && ls tests/*.test.js >/dev/null 2>&1 || exit 0   # no tests yet: allow
if ! npm test --silent > /tmp/taskboard-test.log 2>&1; then
  echo "npm test is failing. Fix it (or message the owner of the failing code) before completing this task:" >&2
  tail -n 25 /tmp/taskboard-test.log >&2
  exit 2
fi
exit 0

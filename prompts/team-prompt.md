Build the TaskBoard app described in SPEC.md, as an agent team.

Spawn 4 teammates and name them backend, frontend, tester and devops. Use Sonnet for each teammate.
- backend: build the API and the JSON file store in server/.
- frontend: build the web UI in web/, using only the API in SPEC.md.
- tester: write node:test tests in tests/ for every API row in SPEC.md. Run npm test,
  and message backend with the exact failing case when a test fails.
- devops: write the Dockerfile, .dockerignore and .github/workflows/ci.yml.

Each teammate edits only the files it owns (see CLAUDE.md). Split the work into small tasks
with dependencies, about 5 per teammate. Wait for your teammates to finish their tasks,
then run npm test and give me a short summary of who built what.

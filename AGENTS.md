<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->

## TypeScript

The project uses TypeScript 6.x for typechecking.

## Repository Overview

- `deq-enviro` is the Utah DEQ Environmental Interactive Map.
- The repository contains a React + Vite frontend in `src/`, Firebase Functions in `functions/`, a Python Cloud Run download service and worker in `cloudrun/`, legacy ETL utilities in `forklift/`, and map artifacts in `maps/`.
- The root and `functions/` packages use pnpm. CI uses pnpm 11 and currently selects Node with `node-version: lts/*`; the Functions package declares Node 22 in `functions/package.json`.
- Firebase Hosting and Functions are deployed alongside the Cloud Run download API and `download-worker` Job. Cloud Run is deployed in `us-central1`; keep the release workflow and deployment action regions aligned.
- Docker is required to build and run the Cloud Run development image. Firebase CLI commands are run through `pnpm exec firebase`.

## Setup And Validation

Install dependencies from the repository root and in `functions/`:

```sh
pnpm install --frozen-lockfile
cd functions && pnpm install --frozen-lockfile && cd ..
```

For most code changes, run the root unit tests, lint, and frontend build:

```sh
pnpm test --run
pnpm run lint
pnpm run build
```

The pull-request workflow runs these checks:

```sh
pnpm test --run
pnpm run lint
pnpm exec playwright install chromium
pnpm test:e2e
cd cloudrun && docker build . --target dev -t download && docker run --rm download pytest
```

Browser tests start their own Vite and Storybook servers on ports 4173 and 6006;
both ports must be free. `e2e/**/*.pw.js` uses Playwright rather than Vitest.
Run `pnpm test:e2e --project=app` or `--project=storybook` to select a suite.
The tests provide a fake Firebase config, use checked-in Remote Config defaults
and mock the searched ArcGIS layer; external services and basemap rendering are
not tested. Storybook tests wait for its story-finished status, including play
function failures. CI installs Chromium with OS dependencies and runs both suites.

The preview workflow builds with `pnpm run build:stage`; production releases use `pnpm run build:prod`. Both build scripts update remote-config defaults first, so they require a root `.env` populated with `VITE_FIREBASE_CONFIG` (see `.env.template`) and Google credentials available through Application Default Credentials. The stage build also builds Storybook. For local builds that do not need a remote-config refresh, use `pnpm run build`.

`pnpm run build:cloudrun` builds the Cloud Run development Docker image. To run the Cloud Run Python tests outside Docker, use an environment with the dependencies in `cloudrun/` installed and run `cd cloudrun && python -m pytest`.

## Cloud Run Download Service

- `cloudrun/src/download/main.py` serves `POST /create_job` and `GET /download/<id>/data.zip`.
- `cloudrun/src/download/worker.py` runs one export using the `JOB_ID` environment variable. `cloudrun/src/download/jobs.py` starts the pre-deployed `download-worker` Job.
- The release workflow deploys the API and worker in `us-central1`. The worker Job uses one task, parallelism one, 2 CPUs, 4 GB memory, a 30-minute task timeout, and zero retries.
- Local development uses port 5010 and the image named `download`; the Docker image connects to the Firestore emulator on port 8080 and Storage emulator on port 9199.
- `scripts/start-emulators.sh` starts the Functions, Storage, and Firestore emulators and filters known noisy `lsof` warnings.

## Useful Project Paths

- `src/main.jsx` and `src/App.jsx`: frontend entry point and application composition.
- `src/app-config.js` and `src/remote_config_defaults.json`: application configuration and generated Remote Config defaults.
- `vite.config.js`, `eslint.config.mjs`, `tailwind.config.js`, and `tsconfig*.json`: frontend build, lint, style, and typecheck configuration.
- `firebase.json`: Firebase Hosting, emulator, rules, and indexes configuration.
- `functions/index.js`, `functions/configs.js`, `functions/search.js`, and `functions/common/`: Firebase Functions and shared code.
- `cloudrun/Dockerfile`, `cloudrun/setup.py`, and `cloudrun/pyproject.toml`: Cloud Run image and Python package setup.
- `.github/workflows/` and `.github/actions/deploy-download-worker/action.yml`: CI, release, and worker deployment configuration.
- `build-scripts/updateRemoteConfigDefaults.js`: fetches remote Firebase Remote Config and updates the generated defaults file.

## Pitfalls

- Use `pnpm test --run` for non-interactive tests; `pnpm run test` starts Vitest in its default mode.
- Emulator ports 8080 and 9199 must be available when running the Cloud Run development image with emulators.
- `pnpm run dev:cloudrun` requires port 5010 to be available and the `download` image to have been built.
- Do not run remote-config update/build scripts without the required `.env` values and Google credentials.
- Keep changes scoped; the working tree may contain unrelated active work.

## Keeping Guidance Current

Update this file when changes affect setup, bootstrap, build, test, lint, run, CI workflows, runtime/tool versions, environment requirements, or project layout. If implementation reveals a command failure, warning, prerequisite, or workaround that affects contributors, document it here. Before finishing a change, check that this guidance remains accurate.

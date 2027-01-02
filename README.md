# Falchion MVP

Browser-only explorer and interest quiz for engineering branches. No password or server: the profile is saved on the device.

## Run it (Windows Command Prompt)

Needs Node.js 22.22 or newer. In this folder:

    npm install
    npm run dev

Open the address it prints. Stop with Ctrl+C.

    npm test          unit tests
    npm run build     production files in dist\
    npm run preview   try the production build

## Adding branch data

Save these in src\data\ and restart `npm run dev`:

- branches.json: array of `Branch` (see schemas.ts). `branchId` and `name` are required.
- branch_scores.json: array of `BranchScore`. `scores` is keyed by the dimensionId
  values in dimensions.json, each score from 0 to 5.

A file with the wrong shape is ignored and the app says so.

The current branch_scores.json is a draft estimate (basis "judgement"). Review it before relying on the quiz results.

## Folders

    src\data\        your data, plus questions.json
    src\lib\         scoring.ts (+ tests), pairs, catalog, data loading, storage
    src\components\  shared pieces
    src\pages\       Welcome, Home, Explore, BranchPage, Compare, Quiz, Results, Shortlist, Profile, Settings, About

Team details for the About page are in src\data\team.ts. Streams are listed in src\lib\streams.ts.

## Things to review

- questions.json: items with "origin": "drafted" are new wording and need your review.
- src\lib\pairs.ts maps each card in similar_pairs.md to branch ids.
- Scoring thresholds are in RULES at the top of src\lib\scoring.ts.
- Screen text is English and written inside the components.
- welcome

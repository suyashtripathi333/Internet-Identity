# CodeScan AI

## Current State
New project. Empty backend and scaffolded frontend.

## Requested Changes (Diff)

### Add
- GitHub repo URL input form to submit a repo for analysis
- Backend: fetch repo file tree and file contents via GitHub API (HTTP outcalls)
- Backend: send code to AI (Gemini via HTTP outcalls) for analysis: bug detection, improvement suggestions, complexity analysis, readable summary
- Backend: store analysis history per user (principal-keyed)
- Frontend: dashboard showing past analyses with status
- Frontend: analysis detail view showing 4 panels: Bugs, Improvements, Complexity, Summary
- Frontend: authentication via Internet Identity
- File parser: supports up to 20 files per repo, limits to code files (js, ts, py, go, rs, java, c, cpp, cs, etc.)

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: define types (AnalysisRecord with id, repoUrl, status, timestamp, results)
2. Backend: HTTP outcall to GitHub API to get repo file tree and read file contents
3. Backend: HTTP outcall to Gemini API to analyze aggregated code
4. Backend: store records per user principal, expose: submitAnalysis, getHistory, getAnalysis
5. Frontend: Internet Identity login gate
6. Frontend: Home/Dashboard page with history list and new analysis form
7. Frontend: Analysis detail page with 4 result panels
8. Frontend: Polling mechanism to check analysis status while processing

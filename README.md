# 21वीं घंटी — Remotion 2D film (Hindi, Bundelkhand folk-horror)

GitHub-first production: this repository is the workspace; GitHub Actions does all heavy work
(alignment, render, audio mix, thumbnails, QC). See `docs/PRODUCTION.md` for the status of each stage.
Private inputs (narration, music, style ZIP, script file) are **not** committed; workflows fetch them from
Google Drive using repository secrets (`INPUT_*_ID`).

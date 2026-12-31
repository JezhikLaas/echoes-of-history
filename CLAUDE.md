## Modulseite (`hosting.json`)

- `hosting.json` holds the module's card texts and announcements for the hosting website (German and English). The
  release workflow checks it with `.github/hosting-check.jq` and attaches it to the release.
- Update it when the description or the requirements change. Add an announcement only for larger versions, never for
  bug fixes, and never change the id of a published one.

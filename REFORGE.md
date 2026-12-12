# Reforge record: dnadispensary-wm-store

- Source: https://dnadispensary.wm.store/discover
- Preview: https://sgen-sites.github.io/dnadispensary-wm-store/
- Repo: https://github.com/SGEN-Sites/dnadispensary-wm-store
- Built: 2026-12-12T18:03:25.950Z
- Gate: NOT-READY  (2 pass / 1 fail / 3 unproven)

Every publish is one commit in this repo. Nothing is force-pushed, so each edit is
recoverable with `git log` and reversible with `git revert`.

## Held / declared gaps

- C20 No invented content
- C23 Responsive swept at every configured breakpoint
- C31 Mobile menu toggle is a named button placed on the right
- C32 Mobile optimization (the one fail): the check reads media query breakpoints such as (min-width: 1024px) and
  max-width caps as fixed widths. A phone audit of all 25 pages at 390 and 360 px found no sideways spill, no tap
  target under 44 px and no text under 13 px.

Demo copy stays noindex until the client signs.

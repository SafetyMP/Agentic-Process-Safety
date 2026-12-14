# Project images

## Purchasing simulation

[Current preview](order-desk.jpg) is an unedited 1440 × 960 Chromium capture of the local production build. Run `npm run demo:e2e` after building and inspect `docs/screenshots/case-opening.jpg`. The app and guide share a byte-identical copy in `apps/aps-demo/public/social-preview.jpg`. Publication requires separate verification.

## Earlier bearings case

Earlier sharing previews showed the opening of the published REQ-218 case, including the material requirement and the buyer-led workflow. The 1440 × 960 JPEG is the unedited opening capture from the GitHub Pages build for commit `89c7389fb84d37e2119c764da7eab571f4db02a9`. Its SHA-256 is `8c4df680657465d592326ffcdba09e8ac9360cbcc9a486910978a86b44753c7c`. [Opening image](req-218-case.jpg) · [Deployment run](https://github.com/SafetyMP/Agentic-Process-Safety/actions/runs/44985475399)

## Earlier comparison interface

`aps-comparison.jpg` is an unedited 1440 × 1000 capture of the public APS app from the verified deployment of commit `3ddc4ae9a0dc42c5af98fa7818121cf18a1b364f` on 2026-11-14. It shows the illustrative 61-second approval case: B executes with an expired approval; C holds the boundary and leaves the purchase outstanding. It contains synthetic inputs only.

The archived comparison image has SHA-256 `45b25c06e54b8087768f4831049e41b1c69896d9f8eb6cd53b2d0a27fe19305c`. [Historical screenshot](aps-comparison.jpg)

This image describes that interface revision; it is not a current CI completion receipt. The source deployment is [run 43645203614](https://github.com/SafetyMP/Agentic-Process-Safety/actions/runs/43645203614). Fresh release acceptance still requires source-bound checks and review of its actual captures.

Keep presentation images here, outside `docs/screenshots/`, which is reserved for the exact seven generated release-QA captures. Older interface imagery remains under [verification evidence](../verification-evidence/aps-continuity/README.md).

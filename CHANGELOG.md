# Changelog

## [2.0.0](https://github.com/scanady/nexus-skills/compare/nexus-agents-v1.4.0...nexus-agents-v2.0.0) (2026-12-06)


### ⚠ BREAKING CHANGES

* **seo:** marketing-seo-analytics-tracking-plan is renamed to marketing-analytics-tracking-plan
* **engineering-github-repo-standards:** references/script-template.sh and .ps1 are removed. The skill applies rulesets instead of classic branch protection. Version 3.0.0.
* **content-technical-project-docs:** content-technical-onboarding-docs is now content-technical-project-docs. Remove the old skill and install the new name.
* **design-ux-application:** nine design skills are removed. Use design-ux-application for application UX, and a visual design skill for the visual system.
* **design-visual-video:** design-visual-explainer-video and design-product-overview-recorder are removed. Install design-visual-video instead.

### Features

* add site-readiness skill and remove dangling skill references ([a2e0acc](https://github.com/scanady/nexus-skills/commit/a2e0acce513d1db92e8e9f79c39d924f6cabdc4c))
* **content-technical-onboarding-docs:** make the README hook a first-time visitor ([607acd5](https://github.com/scanady/nexus-skills/commit/607acd5d2e5c1befd5061da2d3aba1f596bcefab))
* **content-technical-project-docs:** design documents for the rendered page ([f7f71a4](https://github.com/scanady/nexus-skills/commit/f7f71a4bf17f22d0394ae307b38df300dfe13faf))
* **content-technical-project-docs:** rename content-technical-onboarding-docs ([6c9b8bf](https://github.com/scanady/nexus-skills/commit/6c9b8bfe3f4f5041d349d75c42c1f835c1438254))
* **design-ux-application:** add one application UX skill and retire nine overlapping skills ([0fa3f22](https://github.com/scanady/nexus-skills/commit/0fa3f22796d4f24746a9fdb39b48a1f03e820bc9))
* **design-ux-application:** add search and agent checks, change mode, and eval suite ([7e28298](https://github.com/scanady/nexus-skills/commit/7e28298a5376ebf5324b0e17af9bd2490277a6c3))
* **design-ux-application:** search and agent checks, change workflow, eval suite ([64810d2](https://github.com/scanady/nexus-skills/commit/64810d22000aace536857139b87a45cd538a0404))
* **design-ux-application:** steer users so they never get stuck ([a8936fe](https://github.com/scanady/nexus-skills/commit/a8936fedc5aba59cd99f3670751ef9ae080ea808))
* **design-ux-application:** steer users so they never get stuck (1.1.0) ([3df3f48](https://github.com/scanady/nexus-skills/commit/3df3f48a4a09e312104a0ab9cbae094f4c541af9))
* **design-visual-video:** merge the explainer and product video skills into one ([cf188cb](https://github.com/scanady/nexus-skills/commit/cf188cbe882109f1f9c6539a14c4ea0fec416bb9))
* **devops-deploy-site-readiness:** add site launch-readiness skill ([f618382](https://github.com/scanady/nexus-skills/commit/f618382e8f06e76c6d7badf62784146f9c599aa7))
* **engineering-github-repo-standards:** apply rulesets and fix broken API calls ([bad0edb](https://github.com/scanady/nexus-skills/commit/bad0edbec8f8759d6937020159f96a1b59d36528))
* **explainer-video:** add speech check, fresh reviews, viewer checks, and folder guards ([165db80](https://github.com/scanady/nexus-skills/commit/165db807e97a66383f4021d35961cfd3e74ed1c5))
* **explainer-video:** add speech check, fresh reviews, viewer checks, and folder guards ([1a9b6d9](https://github.com/scanady/nexus-skills/commit/1a9b6d958f5fa370db55aca880eba753f0ea287c))
* repo-standards rulesets (3.0.0) and render-aware project docs (1.4.1) ([427fe14](https://github.com/scanady/nexus-skills/commit/427fe14e34e9c2f8dfc66055284def689d907b9c))
* **seo:** rationalize SEO and tracking skills into one twelve-skill set ([b55cdf8](https://github.com/scanady/nexus-skills/commit/b55cdf8183457cefbbffd8cf17b749fe41f0e671))
* shared project folder for explainer, overview, recorder, and scroll skills ([934a390](https://github.com/scanady/nexus-skills/commit/934a390059a11506431252f74749323095ffe1b4))
* shared project folder for explainer, overview, recorder, and scroll skills ([0d13a83](https://github.com/scanady/nexus-skills/commit/0d13a839b409b21807dea33349f84d8308e435a3))


### Bug Fixes

* **catalog:** regenerate skill-catalog.json from committed sources ([a7a3e98](https://github.com/scanady/nexus-skills/commit/a7a3e987adffa0194e87f3cc0070b438c301c95d))
* **skills:** remove references to skills that are not in this repo ([f1b3b79](https://github.com/scanady/nexus-skills/commit/f1b3b79545cad7b108937a4ba4bc52de0fd16a44))
* track scaffolder starter .claude/CLAUDE.md shim ([c7aed2b](https://github.com/scanady/nexus-skills/commit/c7aed2b35af1df924676c67ba7974e8aed408e06))

## [1.4.0](https://github.com/scanady/nexus-skills/compare/nexus-agents-v1.3.0...nexus-agents-v1.4.0) (2026-10-04)


### Features

* add design-visual-explainer-video skill ([#53](https://github.com/scanady/nexus-skills/issues/53)) ([4119d26](https://github.com/scanady/nexus-skills/commit/4119d265f222e1c2c864c66c500b4487ca76847b))


### Bug Fixes

* use stable Gemini image fallback ([#51](https://github.com/scanady/nexus-skills/issues/51)) ([3f42183](https://github.com/scanady/nexus-skills/commit/3f42183aa17538367620fd4066821b64c5d5b616))

## [1.3.0](https://github.com/scanady/nexus-skills/compare/nexus-agents-v1.2.0...nexus-agents-v1.3.0) (2026-09-03)


### Features

* add uninstall flow to Nexus Skills manager and update repo guardrails ([#37](https://github.com/scanady/nexus-skills/issues/37)) ([d0282f5](https://github.com/scanady/nexus-skills/commit/d0282f5b6120b60205f054470bc9dbd32acccd4b))
* replace skill packs with plugin packages ([#45](https://github.com/scanady/nexus-skills/issues/45)) ([3bef0d7](https://github.com/scanady/nexus-skills/commit/3bef0d79c1ed5a2b71161e83eb23b4cefbc1b992))
* **skills:** add data profiler, statistical methods, and chart designer skills ([#43](https://github.com/scanady/nexus-skills/issues/43)) ([a5ccf8e](https://github.com/scanady/nexus-skills/commit/a5ccf8ee8eced6cbdfb5bfefa626a255df464785))
* **skills:** add personal-design-meeting-background ([#44](https://github.com/scanady/nexus-skills/issues/44)) ([f468994](https://github.com/scanady/nexus-skills/commit/f46899432a661c6f8a151cbd7112871946f25aa6))

## [1.2.0](https://github.com/scanady/nexus-skills/compare/nexus-agents-v1.1.0...nexus-agents-v1.2.0) (2026-07-09)


### Features

* align knowledge-context-curator with OKF v0.1 spec ([#30](https://github.com/scanady/nexus-skills/issues/30)) ([8e3970c](https://github.com/scanady/nexus-skills/commit/8e3970ce3dc46534483a50009983ed97fa75baa8))

## [1.1.0](https://github.com/scanady/nexus-skills/compare/nexus-agents-v1.0.1...nexus-agents-v1.1.0) (2026-06-20)


### Features

* **skills:** add tech-dev-git-start-branch and github flow prompts ([2549e60](https://github.com/scanady/nexus-skills/commit/2549e605ee940d64ba035a79b917118578c16ff9))
* **skills:** improve knowledge-ops and github-ops metadata ([1b52ed2](https://github.com/scanady/nexus-skills/commit/1b52ed2d7da10bb7ed5168e403e541e86ff69c09))


### Bug Fixes

* **cli:** update copilot install path to .github/skills ([3a0a85f](https://github.com/scanady/nexus-skills/commit/3a0a85f1054c1854afc8cb1abc6f67898de3f2bd))
* **skills:** differentiate overlapping skills to resolve routing collisions ([98a85f3](https://github.com/scanady/nexus-skills/commit/98a85f3f301651a12d726033978b890a44763bf5))

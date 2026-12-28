# Changelog

## [2.1.0](https://github.com/scanady/nexus-skills/compare/nexus-agents-v2.0.1...nexus-agents-v2.1.0) (2026-12-28)


### Features

* **design-visual:** add game storyboard skill ([#35](https://github.com/scanady/nexus-skills/issues/35)) ([b2836b0](https://github.com/scanady/nexus-skills/commit/b2836b0dd92993ad63ccfe52c95b51bb25ef473d))

## [2.0.1](https://github.com/scanady/nexus-skills/compare/nexus-agents-v2.0.0...nexus-agents-v2.0.1) (2026-12-28)


### Bug Fixes

* **marketing-analytics:** use @ifoundry/kure-insights in the instrumentation skill ([#33](https://github.com/scanady/nexus-skills/issues/33)) ([00fac42](https://github.com/scanady/nexus-skills/commit/00fac4222985b5f93f08553fe93d06c252a50197))

## [2.0.0](https://github.com/scanady/nexus-skills/compare/nexus-agents-v1.4.0...nexus-agents-v2.0.0) (2026-12-28)


### ⚠ BREAKING CHANGES

* **seo:** marketing-seo-analytics-tracking-plan is renamed to marketing-analytics-tracking-plan
* **engineering-github-repo-standards:** references/script-template.sh and .ps1 are removed. The skill applies rulesets instead of classic branch protection. Version 3.0.0.
* **content-technical-project-docs:** content-technical-onboarding-docs is now content-technical-project-docs. Remove the old skill and install the new name.
* **design-ux-application:** nine design skills are removed. Use design-ux-application for application UX, and a visual design skill for the visual system.
* **design-visual-video:** design-visual-explainer-video and design-product-overview-recorder are removed. Install design-visual-video instead.

### Features

* add site-readiness skill and remove dangling skill references ([a2e0acc](https://github.com/scanady/nexus-skills/commit/a2e0acce513d1db92e8e9f79c39d924f6cabdc4c))
* **content-copy-clear-writing:** absorb humanizer, add bare-model eval suite ([0bb29bf](https://github.com/scanady/nexus-skills/commit/0bb29bfde1142e92a30cfc3a9375d3ba5683766e))
* **content-technical-onboarding-docs:** make the README hook a first-time visitor ([607acd5](https://github.com/scanady/nexus-skills/commit/607acd5d2e5c1befd5061da2d3aba1f596bcefab))
* **content-technical-project-docs:** design documents for the rendered page ([f7f71a4](https://github.com/scanady/nexus-skills/commit/f7f71a4bf17f22d0394ae307b38df300dfe13faf))
* **content-technical-project-docs:** rename content-technical-onboarding-docs ([6c9b8bf](https://github.com/scanady/nexus-skills/commit/6c9b8bfe3f4f5041d349d75c42c1f835c1438254))
* **data-visual-chart-designer:** eval suite, routing probe, mobile and advice fixes ([b47c38a](https://github.com/scanady/nexus-skills/commit/b47c38a5f046b4dc634185889cf830db9ae87a79))
* **design-ux-application:** add inline help for fields and sections ([#30](https://github.com/scanady/nexus-skills/issues/30)) ([21209ae](https://github.com/scanady/nexus-skills/commit/21209aea4787d162236c1ac6f144176f28178eae))
* **design-ux-application:** add one application UX skill and retire nine overlapping skills ([0fa3f22](https://github.com/scanady/nexus-skills/commit/0fa3f22796d4f24746a9fdb39b48a1f03e820bc9))
* **design-ux-application:** add search and agent checks, change mode, and eval suite ([7e28298](https://github.com/scanady/nexus-skills/commit/7e28298a5376ebf5324b0e17af9bd2490277a6c3))
* **design-ux-application:** search and agent checks, change workflow, eval suite ([64810d2](https://github.com/scanady/nexus-skills/commit/64810d22000aace536857139b87a45cd538a0404))
* **design-ux-application:** steer users so they never get stuck ([a8936fe](https://github.com/scanady/nexus-skills/commit/a8936fedc5aba59cd99f3670751ef9ae080ea808))
* **design-ux-application:** steer users so they never get stuck (1.1.0) ([3df3f48](https://github.com/scanady/nexus-skills/commit/3df3f48a4a09e312104a0ab9cbae094f4c541af9))
* **design-ux-flow:** add bug-fix and polish round skill ([#25](https://github.com/scanady/nexus-skills/issues/25)) ([0b1d567](https://github.com/scanady/nexus-skills/commit/0b1d5676aea311fe5cdd6f0aeb20c3c50ca60c81))
* **design-ux-marketing:** add marketing site UX skill and eval suite ([ffb0066](https://github.com/scanady/nexus-skills/commit/ffb00667e9b3e4e480928de120690daafe711462))
* **design-ux-marketing:** add marketing site UX skill and eval suite ([265ad81](https://github.com/scanady/nexus-skills/commit/265ad81cb3872b30fa727fcaae13c200fe34c55b))
* **design-ux:** add field help guidance to marketing and flow skills ([#31](https://github.com/scanady/nexus-skills/issues/31)) ([f98f5e4](https://github.com/scanady/nexus-skills/commit/f98f5e4e6cbfea4b4b766e6a583b38556f56848e))
* **design-visual-image-generator:** prompt-quality eval suite and v1.1.0 ([cd1c94e](https://github.com/scanady/nexus-skills/commit/cd1c94e695781690177664eb1fa1d1eabfd350b8))
* **design-visual-video:** add a sound check before the final render ([d8bd2ec](https://github.com/scanady/nexus-skills/commit/d8bd2ec8600b73a20329ebe966d242c536ca0923))
* **design-visual-video:** merge the explainer and product video skills into one ([cf188cb](https://github.com/scanady/nexus-skills/commit/cf188cbe882109f1f9c6539a14c4ea0fec416bb9))
* **design-visual-video:** sound check before render, working copy button ([789ced6](https://github.com/scanady/nexus-skills/commit/789ced64789af76b5ecf69027392d07298185cb5))
* **design-visual:** route logos and icons to visual identity, trim image prompt template ([ffc4b5d](https://github.com/scanady/nexus-skills/commit/ffc4b5d212ce764c0eb7a597ae73dce9e4092897))
* **design:** bundle Node image generators and discover stable models ([#29](https://github.com/scanady/nexus-skills/issues/29)) ([12cc0da](https://github.com/scanady/nexus-skills/commit/12cc0dadb016c395ed02e46e135e4c858025dc1c))
* **devops-deploy-site-readiness:** add site launch-readiness skill ([f618382](https://github.com/scanady/nexus-skills/commit/f618382e8f06e76c6d7badf62784146f9c599aa7))
* **devops-deploy:** add stealth site skill ([#32](https://github.com/scanady/nexus-skills/issues/32)) ([9fcf9f8](https://github.com/scanady/nexus-skills/commit/9fcf9f88543d6e76d3a53e7d691f8eca1ac068c1))
* **engineering-github-repo-standards:** apply rulesets and fix broken API calls ([bad0edb](https://github.com/scanady/nexus-skills/commit/bad0edbec8f8759d6937020159f96a1b59d36528))
* **evals:** add content-copy-clear-writing known-good references ([80f3578](https://github.com/scanady/nexus-skills/commit/80f3578a040f44afd4de0c3991fa60a641bf9a18))
* **evals:** eval lint, calibration references, and configurable judges ([45fd182](https://github.com/scanady/nexus-skills/commit/45fd182bea8a57459dadc133c12d724784716b70))
* **evals:** eval lint, calibration references, and configurable judges ([76f77a1](https://github.com/scanady/nexus-skills/commit/76f77a165104c4ce8ac1211b8a277819d2db41c5))
* **explainer-video:** add speech check, fresh reviews, viewer checks, and folder guards ([165db80](https://github.com/scanady/nexus-skills/commit/165db807e97a66383f4021d35961cfd3e74ed1c5))
* **explainer-video:** add speech check, fresh reviews, viewer checks, and folder guards ([1a9b6d9](https://github.com/scanady/nexus-skills/commit/1a9b6d958f5fa370db55aca880eba753f0ea287c))
* **marketing-analytics:** Insights instrumentation skill and shared event taxonomy ([#26](https://github.com/scanady/nexus-skills/issues/26)) ([4eb2620](https://github.com/scanady/nexus-skills/commit/4eb26208df643e6e93c2c870d34ed27c88c5079e))
* **marketing-analytics:** SpikeForge learnings; rename Insights skill to tracking-instrumentation ([#27](https://github.com/scanady/nexus-skills/issues/27)) ([cca460f](https://github.com/scanady/nexus-skills/commit/cca460f6bee44f9e2650f85b829750432f699e78))
* repo-standards rulesets (3.0.0) and render-aware project docs (1.4.1) ([427fe14](https://github.com/scanady/nexus-skills/commit/427fe14e34e9c2f8dfc66055284def689d907b9c))
* **seo:** rationalize SEO and tracking skills into one twelve-skill set ([b55cdf8](https://github.com/scanady/nexus-skills/commit/b55cdf8183457cefbbffd8cf17b749fe41f0e671))
* shared project folder for explainer, overview, recorder, and scroll skills ([934a390](https://github.com/scanady/nexus-skills/commit/934a390059a11506431252f74749323095ffe1b4))
* shared project folder for explainer, overview, recorder, and scroll skills ([0d13a83](https://github.com/scanady/nexus-skills/commit/0d13a839b409b21807dea33349f84d8308e435a3))
* **skill-reinterpreter:** enable model invocation ([5a59c91](https://github.com/scanady/nexus-skills/commit/5a59c91ddf2a90f8b5e8bb6b842e10ef0cce22b5))
* **skill-reinterpreter:** enable model invocation ([a432a1e](https://github.com/scanady/nexus-skills/commit/a432a1e67ebec97df0d4bfee0d324b6b097a6f6e))
* **skills:** add marketing-product-comparison-page ([a79285c](https://github.com/scanady/nexus-skills/commit/a79285ca07a3258ed56814fe1445575cc22de0d3))
* **skills:** add marketing-product-comparison-page ([5024be4](https://github.com/scanady/nexus-skills/commit/5024be496da4ec7d59b9d4ddb6344ec5bc3aff7e))
* **skills:** audit library, consolidate 151 to 135 skills, rebuild catalog ([b2ba282](https://github.com/scanady/nexus-skills/commit/b2ba2820bcbb2f57de8eb0596c518e813ebfc953))
* **skills:** audit library, consolidate to 135 skills, rebuild catalog ([b58e60e](https://github.com/scanady/nexus-skills/commit/b58e60ee71d84d536dfd8d7619d1393f89c8e1c4))
* **skills:** UX checks for color roles, generated-UI decoration, heroes, and template sites ([641ab39](https://github.com/scanady/nexus-skills/commit/641ab399933294643210affd5f9a7bd2d1fee523))
* **skills:** UX checks for color roles, generated-UI decoration, heroes, and template sites ([3be7917](https://github.com/scanady/nexus-skills/commit/3be79173e52aaae9e369a7571840b534b5baeb34))


### Bug Fixes

* **catalog:** make local catalog builds match a clean CI checkout ([551ebea](https://github.com/scanady/nexus-skills/commit/551ebea79f74164538b6badfca052a7ea0c46e9b))
* **catalog:** make local catalog builds match a clean CI checkout ([3443955](https://github.com/scanady/nexus-skills/commit/3443955bd27e69edc9b46c344a7eecf00e148ce1))
* **catalog:** regenerate catalog from a fresh scan, drop empty references dir ([28604cb](https://github.com/scanady/nexus-skills/commit/28604cbe22c8c0255b717840a292b4b8688222ce))
* **catalog:** regenerate skill-catalog.json from committed sources ([a7a3e98](https://github.com/scanady/nexus-skills/commit/a7a3e987adffa0194e87f3cc0070b438c301c95d))
* **design-visual-video:** copy storyboard feedback without a secure context ([ca1f6bb](https://github.com/scanady/nexus-skills/commit/ca1f6bbd20ea3af53900c934502d4acee29c5683))
* **design-visual-video:** keep generated music instrumental ([#24](https://github.com/scanady/nexus-skills/issues/24)) ([436ec53](https://github.com/scanady/nexus-skills/commit/436ec53d3f2e3ce9f2a443bfb2e9d6c941b7c241))
* **evals:** add screenshot helper missing from previous commit ([40b7eb6](https://github.com/scanady/nexus-skills/commit/40b7eb64f5ac2dcdd9adb8f5ca37804806ecec99))
* **skills:** remove references to skills that are not in this repo ([f1b3b79](https://github.com/scanady/nexus-skills/commit/f1b3b79545cad7b108937a4ba4bc52de0fd16a44))
* **skills:** resolve routing collisions (716/718) ([a453e96](https://github.com/scanady/nexus-skills/commit/a453e96a23027f9a5f61c5d45bcdfe28ab3895c3))
* **skills:** resolve routing collisions found by the library routing eval ([b0aacad](https://github.com/scanady/nexus-skills/commit/b0aacade287868bda613b7153072098191ec1860))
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

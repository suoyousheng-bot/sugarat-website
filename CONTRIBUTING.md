# Contributing to the Sugarat website

1. Fork this repository, or use a feature branch here if you have write access.
2. Branch from the latest `main`. Run `npm ci`, `npm test`, and `npm run build:vercel`. Use Node.js 24 to match CI.
3. Push your branch and open a pull request into `main`. Describe what changed, how you tested it, and include screenshots for visual changes.
4. Wait for a maintainer’s approval and the **Verify website** check. If you push another commit after approval, request a fresh review. A repository maintainer merges the PR on GitHub.

The production site is published through the existing Vercel project. Website CI builds the site for review and does not publish it. Keep local environment files and credentials out of Git.

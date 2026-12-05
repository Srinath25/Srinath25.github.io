# Srinath Ravi — Portfolio

Personal portfolio of **Srinath Ravi**, DevOps Engineer & Team Lead (AWS Certified Solutions Architect).

**Live:** https://srinath25.github.io/

## Stack
- Static HTML, CSS and vanilla JS — no build step
- Three.js hero (glossy skill bubbles), GSAP + ScrollTrigger, Lenis smooth scroll, Matter.js toolbox playground
- Official logos self-hosted in `assets/logos` (Devicon, Simple Icons, AWS Architecture Icons); Lucide line icons

## Delivery
GitHub Actions (`.github/workflows/deploy.yml`) deploys to GitHub Pages:
1. on every push to `main`, and daily at 07:00 IST
2. refreshes the latest YouTube uploads into `assets/videos.json` (`scripts/fetch_videos.py`)
3. fails the build if any local asset the page references is missing
4. publishes with `actions/deploy-pages`

## Run locally
```bash
npx http-server -p 5173 -c-1
```

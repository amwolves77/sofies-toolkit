# Sofie's Toolkit

A clean, minimalist copy of Sofie's edition of My Brilliant Brain. Four simple steps on one calm landing page:

1. **Understand Your Brain**: short lessons, one topic at a time, with Previous and Next.
2. **Practice**: 15 interactive exercises, one at a time. Start with today's exercise or pick any skill.
3. **Visual Tools**: 8 visual maths tools from The Math Learning Center, each with guided challenges, one tool open at a time.
4. **Routine & Notes**: a daily practice checklist, personal strategies and a private journal, all stored on the device.

Every sub-view has a single "← Back" link at the top left.

The original Sofie edition (https://my-brilliant-brain.netlify.app) is a separate app and is not changed by this copy.

## Develop

    npm install
    npm run dev
    npm test
    npm run build
    node e2e/check.mjs http://localhost:4795/sofies-toolkit/ local --shots

## Deploy

Static site on GitHub Pages (not Netlify), repo amwolves77/sofies-toolkit, published from the gh-pages branch:

    npm run build
    npx gh-pages -d dist

Live: https://amwolves77.github.io/sofies-toolkit/

## Privacy

No accounts, analytics or tracking. Data stays in localStorage under brilliant-brain-minimal:v1 and brilliant-brain-minimal:checklist:v1. The page is marked noindex, nofollow and robots.txt disallows crawlers. Routing uses the URL hash, so refreshes never 404 on GitHub Pages.

# BarbellIQ website

Marketing site for BarbellIQ (the app is in `kelseybones/barbelliq`). Plain HTML, CSS and JavaScript with no build step, like `kelseybones/plateiq-website`. GitHub Pages serves the `main` branch as it is, so merging puts a change live. This repo is public.

- The owner is non-technical: explain things in plain, everyday language and do the technical parts for them.
- To look at it: `python3 -m http.server` in this folder, then open the address it prints.
- The address is `barbelliq.asteriskcollective.co.uk`. The domain is in Squarespace, with a CNAME record to `kelseybones.github.io`. The `CNAME` file here tells GitHub Pages about it, so don't delete it.

## Still placeholder

- **Launch sign-up** (`#launch`) checks the address but sends and saves nothing, and says so. Connecting it needs a privacy policy page first.
- **`noindex`** in `index.html` keeps the site out of Google until it's ready.
- Privacy policy, terms and support pages are needed before the App Store.

## Look

- Colours, dots and wording rules match the app (`BarbellIQ/Look/`). Black page, Manrope text, JetBrains Mono numbers. Orange means a tick or a change, not decoration.
- Colour comes from the dots. No smooth glowing gradients: the owner rejected them.
- Write "IQ" in JetBrains Mono wherever the name is large or in the hero, because "llI" blurs together in Manrope.
- No full stops on titles, labels or buttons. Grey text is never bold. Spacing in steps of 4px.
- The hero card follows the app's rule: every set at the top of the range adds 2.5 kg, which is a 1.25 plate on each side.
- Only claim what the app does or what has been decided for launch.

## Accessibility

Aim for WCAG 2.2 AA. Dots are hidden from screen readers, and charts have a text label. With Reduce Motion on, animations go straight to the end. Nothing moves for more than five seconds unless the person starts it, and the rest timer can be paused. Check at 320px wide.

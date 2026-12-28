# BarbellIQ website

Marketing site for BarbellIQ (the app is in `kelseybones/barbelliq`). Plain HTML, CSS and JavaScript with no build step, like `kelseybones/plateiq-website`. GitHub Pages serves the `main` branch as it is, so merging puts a change live. This repo is public.

- The owner is non-technical: explain things in plain, everyday language and do the technical parts for them.
- To look at it: `python3 -m http.server` in this folder, then open the address it prints.
- The address is `barbelliq.asteriskcollective.co.uk`. The domain is in Squarespace, with a CNAME record to `kelseybones.github.io`. The `CNAME` file here tells GitHub Pages about it, so don't delete it.

## Still placeholder

- **`noindex`** in `index.html` keeps the site out of Google until it's ready.
- **Pro** isn't on sale. Before it is, add its terms to `terms/` (price, renewal, cancelling, refunds) and check them against the UK subscription rules that start on 1 January 2027.

## Launch list

The form in the hero (`#launch`) sends the address to the `join-launch-list` function in BarbellIQ's own Supabase project (`itlvoyjsnalutvqrsybj`, London). It saves the address and sends one confirmation through Resend, once ever for each address and at most 50 a day. The code, the words of the email and the table are in `supabase/` in the app's repo. The Resend key is a secret in Supabase: never put one here. We promise one more email at the UK launch, then deletion within 30 days (privacy policy, section 10), so delete the list and take the form down after sending it.

## Privacy policy, terms and support

`privacy/`, `terms/` and `support/` must match what the app really does, so check the app's code before changing a claim. Update them, and the date at the top, whenever the app or site collects something new or uses another company. Facts they rely on: the app has no analytics or error reporting, the database is in London, Resend keeps emails for 30 days in the US, and heart rate is never saved. The app and Google's sign-in page link to these addresses, so don't move them.

## Look

- Colours, dots and wording rules match the app (`BarbellIQ/Look/`). Black page, Manrope text, JetBrains Mono numbers. Orange means a tick or a change, not decoration.
- Colour comes from the dots. No smooth glowing gradients: the owner rejected them.
- Write "IQ" in JetBrains Mono wherever the name is large or in the hero, because "llI" blurs together in Manrope.
- No full stops on titles, labels or buttons. Grey text is never bold. Spacing in steps of 4px.
- The hero card follows the app's rule: every set at the top of the range adds 2.5 kg, which is a 1.25 plate on each side.
- Only claim what the app does or what has been decided for launch.

## Accessibility

Aim for WCAG 2.2 AA. Dots are hidden from screen readers, and charts have a text label. With Reduce Motion on, animations go straight to the end. Nothing moves for more than five seconds unless the person starts it, and the rest timer can be paused. Check at 320px wide.

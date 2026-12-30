# Contrarian Design

The Contrarian Design website, live at https://contrarian.apostrophie.org. An Apostrophie company.

To update: replace `index.html` (and any image in `work/`) and commit. Changes go live in a few minutes.

## Words and credits

- Contrarian is a design collective. Do not call it a studio.
- Credit the work to the collective: "a member of our collective", or "a Contrarian" in a short credit. Do not name our own people on a page, in a picture, in alt text or in a film. Clients, photographers and other makers keep their names.
- The contact address on every page is la@apostrophie.org.
- Cotte D'Armes: Contrarian designed the first website only. The name, the logo and the line in it belong to the house. Say that we followed the line, never that we drew it, and never list branding or a logo as our work there.

## Previous brands

The strip under the hero shows brands that people on the team have worked on. Keep the words "Previous brands the Contrarian team has worked on". The work section is only for Contrarian projects, so these logos stay out of it.

- Each logo is one file in `brands/`, in one color (`#f2efe9`). To remove a brand, delete its `<li>` in `index.html` and its file.
- `--h` on the picture is its height on a wide screen. Set it by eye, so that no logo looks louder than the next one.

## The work filters

Every project lives in the `W` list in `index.html`.

- `h` is the opening line of the card, in bold: 3 to 11 words that make a visitor feel the idea. `d` is the short story under it, and it also says what the project is. Keep both together under 50 words on a big card. Every fact in them has to be on the project's own page.
- `tags` lists the kinds of work the project shows, the main one first: `branding`, `site`, `packaging`, `experiential`, `campaigns`, `digital`, `editorial`. Only add a tag when the project's page shows that kind of work.
- `pic` is optional. It names the picture the card shows under a filter, saved in `work/wall/` at 1280 x 800.
- `c:1` marks a concept. Concepts leave the big cards and join the small "Concepts" wall under the real projects, 4 across on a desktop and 2 on a phone. The small card shows `h` and `d` too, so give a concept 1 short sentence in `d`. Today: C'Real, DRAWS, Soft Spot, Nice Cream!, Edgeproof, Bakeria and Privie.
- `go` is the words of the card link. Name the first thing a visitor can do on that page, such as "Open the book". Without it the link says "See how we made it".
- Order: real projects first, then concepts. In the big wall, light and dark pictures form a checkerboard, and neighbors do not share a sector or a color.
- The filter names, their one line notes and the brief box each one ticks are in the `F` list just above `W`. The counts and the small maps update on their own. In a note, `{n}` becomes the number of cards on show. Check the packaging and experiential notes ("All {n} are designs...") when a project there has been printed or built.
- Every filter has its own link: `https://contrarian.apostrophie.org/?work=packaging`.

## Unlisted pages

`work/kevinkendall/` is a concept website for songwriter Kevin Kendall. It is live at its own address, but it is not in the `W` list and the home page does not link to it. The page asks search engines not to list it. To show it on the home page later, add it to `W` with `c:1` and a card film and picture, like the other concepts.

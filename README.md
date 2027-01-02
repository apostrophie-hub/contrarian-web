# Contrarian Design

The Contrarian Design website, live at https://contrarian.apostrophie.org. An Apostrophie company.

To update: change `index.html` (and any image in `work/`) and commit. Changes go live in a few minutes.

## One screen

The home page does not slide. It stays on one screen, and the scroll brings in the next module. About 2,400 small bars, cut at the angle of the mark, never leave the stage. They become the picture of each module: an arena that rises for one thing, a stream that passes one thing that stands still, four objects for the rules, four for the steps, a billboard, a road, a question mark. A picture must explain the words beside it. If it needs an explanation, draw another one.

- `index.html` holds all the words, in normal page order. It works without the motion: with JavaScript off, with "reduce motion" on, or with the "Motion on" switch off, the page is a normal page that slides.
- `motion/motion.js` is the director. `add(...)` lists the modules in order, and each `beat(...)` is one stop of the scroll: the room color, the look of the bars, and the words that arrive. `tr` is how far the scroll goes to the next stop, in screen heights.
- One push of the wheel, the trackpad or the finger brings one module, always at the same calm speed. `follow` sets that speed (`LH*1.05` is screen heights a second), `push` counts the pushes. Slower is safer than faster.
- The work is as large as the screen allows: beside the words on a wide window, over them on a window that is more square and on a phone. `work` measures all of this. The place for a picture is always 16:10 and so is every film and picture of a project, so nothing is cut off. Give a new project 16:10 files, at least 1280 x 800. The film starts when its screen arrives, and the films of the concepts run while their screen is on.
- One topic is one stop. The four rules share one screen and so do the four steps, so that the work comes early. The question "How far do you want to go?" and its two offers share one screen too.
- Nothing ever scrolls inside a module. `whole` measures each module in the window. What does not fit gets a little smaller, at the same proportions. Where it would be too small to read (`SMALL`), a module with `pages(...)` takes pages, and each page is a whole screen with its own push: the brief has 3, the questions 2, the offers 2. On a large screen the pages stand side by side on one screen.
- A browser that is zoomed in or out can rest a part of a pixel beside a stop. `find` counts that as the stop. Without this the films do not start.
- On a phone, the module holds still while the keyboard is open. When the brief is sent, "Brief sent" takes the whole screen in place of the form.
- The normal cursor stays. Nothing follows it, except the picture over the list of the kinds of work.
- `motion/field.js` draws the bars (WebGL2, no library). Each object is a short function that returns a list of bars. If the browser cannot draw it, the page turns into the normal page.
- `motion/motion.css`: part 1 is for everybody, part 2 (`.mo`) is for the one screen page only.
- After a change to a file in `motion/`, raise its `?v=` number in `index.html`.
- Before a change goes live, look at every stop at 1920 x 950, 1438 x 784, 1280 x 600, 900 x 735, 768 x 950, 390 x 844, 390 x 664, 360 x 640, 375 x 553 and 844 x 340 (a phone on its side), and once with the browser at 90 percent zoom. Nothing may sit under the menu or under the line at the bottom. Send the brief once on a phone size, with a made up address for the form.

## Words and credits

- Contrarian is a design collective. Do not call it a studio.
- Credit the work to the collective: "a member of our collective", or "a Contrarian" in a short credit. Do not name our own people on a page, in a picture, in alt text or in a film. Clients, photographers and other makers keep their names.
- The contact address on every page is la@apostrophie.org.
- Cotte D'Armes: Contrarian designed the first website only. The name, the logo and the line in it belong to the house. Say that we followed the line, never that we drew it, and never list branding or a logo as our work there.

## Previous brands

The module after the hero shows brands that people on the team have worked on. Keep the words "Previous brands the Contrarian team has worked on". The work section is only for Contrarian projects, so these logos stay out of it.

- Each logo is one file in `brands/`, in one color (`#f2efe9`). To remove a brand, delete its `<li>` in `index.html` and its file.
- `--h` on the picture is its height on a wide screen. Set it by eye, so that no logo looks louder than the next one.

## The work filters

Every project lives in the `W` list in `index.html`.

- `h` is the opening line of the card, in bold: 3 to 11 words that make a visitor feel the idea. `d` is the short story under it, and it also says what the project is. Keep both together under 50 words on a big card. Every fact in them has to be on the project's own page.
- `tags` lists the kinds of work the project shows, the main one first: `branding`, `site`, `packaging`, `experiential`, `campaigns`, `digital`, `editorial`. Only add a tag when the project's page shows that kind of work.
- `pic` is optional. It names the picture the card shows under a filter, saved in `work/wall/` at 1280 x 800.
- Every real project gets the billboard for itself, in a room of its own color. Add that color to `ROOMS` in `motion/motion.js`, by edition number. Take it from the project, and give it a different family than its neighbors. The words turn black or white on their own.
- `c:1` marks a concept. Concepts leave the billboard and join the small "Concepts" wall after the real projects, 4 across on a desktop and 2 on a phone. The small card shows `h` and `d` too, so give a concept 1 short sentence in `d`. Today: C'Real, DRAWS, Soft Spot, Nice Cream!, Edgeproof, Bakeria and Privie.
- `go` is the words of the card link. Name the first thing a visitor can do on that page, such as "Open the book". Without it the link says "See how we made it".
- Order: real projects first, then concepts. Neighbors do not share a sector or a color.
- The filter names, their one line notes and the brief box each one ticks are in the `F` list just above `W`. The counts and the small maps update on their own. In a note, `{n}` becomes the number of cards on show. Check the packaging and experiential notes ("All {n} are designs...") when a project there has been printed or built.
- Every filter has its own link: `https://contrarian.apostrophie.org/?work=packaging`.

## Unlisted pages

`work/kevinkendall/` is a concept website for songwriter Kevin Kendall. It is live at its own address, but it is not in the `W` list and the home page does not link to it. The page asks search engines not to list it. To show it on the home page later, add it to `W` with `c:1` and a card film and picture, like the other concepts.

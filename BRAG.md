# Nexora Universe launch video

With the brag skill installed, open this repository in Codex and send the following prompt.

```text
$brag --title "Nexora Universe" --format landscape --duration 20 --no-music
Use BRAG.md as the creative brief. Render a local preview. Leave the website unchanged.
```

For a phone version, replace landscape with vertical and frame each shot separately so the text stays readable.

## Storyboard

| Time | Picture and movement | On-screen copy |
| --- | --- | --- |
| 0–4 s | Open on the Sun. Pull back to the eight moving planets on the homepage. Hold the portfolio title clear of the orbit. | Akash Pandey · Nexora Universe |
| 4–8 s | Follow Mars and select Skills. Match the Sun in the next shot to the Sun in the first. | Pick a planet |
| 8–13 s | Reveal the asteroid belt and moons in the Milky Way. Select a skill star that has a public project match. Keep the skill and matching project in focus. | Follow a skill |
| 13–18 s | Open that project's public case study. Show one useful interaction or an actual UI detail. Keep the sample label visible for demo content. | Use the current project title |
| 18–20 s | Return to Earth and hold on Akash's name and GitHub handle. | Akash Pandey · @akashpandey00866-tech |

## Visual and content notes

- Use the public portfolio as the source of truth. Check the current planet links in `src/components/solar.tsx` and skill mapping in `src/components/constellation.tsx`.
- Keep the black sky, warm sunlight, emerald accents and existing type. Use the planet textures in `public/planets/`. Preserve asset credits from the site, including the [Milky Way illustration](https://www.eso.org/public/images/eso1339g/) by NASA/JPL-Caltech/ESO/R. Hurt under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Indicate any edits.
- If there is no published project match, show the skill search and return to the About section for the school portal description.
- Keep admin screens, private records, environment files and local account data out of the video. Use only verified public work and clearly identify examples.
- Keep the render in `brag-output/` outside the public site. Review the first and last frames, labels and mobile crop before sharing.

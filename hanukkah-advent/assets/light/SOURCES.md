# The Mischievous Light A1 artwork

Original painted game assets generated with the built-in image_gen tool on 11 December 2026.
No user photographs or external images were embedded.

- [Kitchen](kitchen.png): fixed furniture and background.
- [Bedroom](bedroom.png): fixed furniture and background.
- [Magic Room](magic-room.png): fixed furniture and background, nine-light hanukkiah.
- [Original object atlas](objects.png): 4 columns by 3 rows of painted props, including sleeping/eating cat variants.
- [Clean transparent object atlas](objects-cutout.png): final runtime sprites, alpha range 0–255. An image_gen edit removed the pale backdrop while preserving grid positions.

[Full scene/atlas prompts](generation-prompts.json) and [cutout edit prompt](cutout-prompt.txt).
Original tool outputs remain in Codex generated_images. No Python image edits were used.

Before/After use the SAME room bitmap and SAME sprite atlas. Only the randomly selected object layers change.
CSS performs sprite selection, positions, size and hue shifts; no independently generated After image can introduce accidental differences.
The floating/flying/returning light and one warm flash use CSS animations, with reduced-motion support.

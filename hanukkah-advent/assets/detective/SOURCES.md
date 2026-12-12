# Nonsense Detective A1 artwork

Two original illustrations generated with built-in image_gen on 9 December 2026.
No photographs or external reference images were used. Originals remain in Codex generated_images.

- `detective.png`: friendly turquoise detective examining a case folder; introduction.
- `nonsense.png`: banana driving a blue bus with a cat passenger; reward.

Exact prompts: [generation-prompts.json](generation-prompts.json).
Case image/audio fields remain optional/null; no empty slots are rendered.

## Illustrated cases — 12 December 2026

Three original sprite atlases generated with built-in image_gen. Each atlas contains 15 scenes in a 3-column × 5-row grid, read left-to-right/top-to-bottom. No external images or user photos were used. No image manipulation or bitmap slicing is needed: CSS displays the matching cell.

- [normal-cases.png](normal-cases.png): literal illustrations for all 15 normal sentences, in data order.
- [silly-cases.png](silly-cases.png): literal playful illustrations for all 15 absurd sentences, including the boy drinking a chair, soup with a shoe, a cat driving a bus and a teacher eating a board.
- [corrected-cases.png](corrected-cases.png): all 15 corresponding corrected sentences, in the same order. Displayed only after the child chooses the correction.

All atlases are 1024×1536, so each displayed cell uses aspect ratio10:9. [Exact prompts, scene order and retained original generated paths](case-prompts.json). Original files remain in Codex generated_images. Earlier note that case images were null describes the initial implementation; every current case now has an image.

## Freely previewable correction options and short rounds

Current bank is10cards: normal1/4/6/13/15 and silly1/3/7/8/10. Each round shows5; the next completed replay uses the other5. The earlier45-scene atlas set is retained as original source artwork.

New [option-cases.png](option-cases.png), built-in image_gen,2columns×5rows,1024×1536. The two incorrect alternatives for each current silly card are illustrated literally: fish/banana driving a bus; boy drinking a shoe/book; sandwich/pencil riding a bike; soup with a hat/sock; singing table/spoon. Correct alternatives use the matching corrected-cases cell. [Exact prompt and retained original path](option-prompts.json). All three options can be previewed as full sentences with pictures; confirmation is separate. CSS uses an inset to prevent neighbouring atlas cells from showing, within a stable-size frame.

# Art dataset manifest (CC0, human-made)

This folder lists art assets with a caption, source link and license per row. It stores no image files: a training run downloads the files from the source links.

Rows: ambientCG materials and other assets, Poly Haven textures, models and HDRIs, and Kenney asset packs.

## Licenses (read at the source on 2026-11-30)
- Poly Haven: all assets are CC0 (https://polyhaven.com/license).
- ambientCG: CC0 (https://docs.ambientcg.com/license/).
- Kenney: game assets on its asset pages are CC0 (https://kenney.nl/support).
- OpenGameArt is not included yet: licenses differ per asset and each one must be checked first.

## Rules
- Human-made assets only. No AI-generated images.
- Captions are built from the source's own title, categories and tags. They are short and are not a description of the picture itself.
- Kenney rows only name the pack and point to https://kenney.nl/assets (per-pack links were not verified).
- No quality claim is made about any graphics model. Evaluation would be a held-out set plus checks on generated files.

Files: `manifest-01.jsonl` and following (fields: id, name, kind, caption, author, source_url, license, license_source, human_made).

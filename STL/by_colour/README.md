# NAFSAN DOG R1: three colours on a 220 × 220 mm bed

`ALL_COLOURS_220mm/` has all 13 printed parts on **2 plates** that each fit a 220 × 220 mm bed, saved as
**one STL file per colour and plate**:

| Plate | Filament | File | Parts | Material |
|---|---|---|---|---|
| 1 | Blue | `NAFSAN_DOG_PLATE_1_BLUE_parts.stl` | chassis | ≈ 80 cm³ (≈ 100 g PLA, solid) |
| 1 | Orange | `NAFSAN_DOG_PLATE_1_ORANGE_parts.stl` | 4 shins | ≈ 16 cm³ (≈ 20 g PLA, solid) |
| 1 | Translucent | `NAFSAN_DOG_PLATE_1_TRANSLUCENT_parts.stl` | roof cover | ≈ 33 cm³ (≈ 40 g PLA, solid) |
| 2 | Blue | `NAFSAN_DOG_PLATE_2_BLUE_parts.stl` | 4 thighs, tail crank | ≈ 29 cm³ (≈ 36 g PLA, solid) |
| 2 | Orange | `NAFSAN_DOG_PLATE_2_ORANGE_parts.stl` | head (face down), tail | ≈ 25 cm³ (≈ 31 g PLA, solid) |

The solid weights are upper limits: with infill the parts use less.

![plate 1](ALL_COLOURS_220mm/preview_plate_1_colours_220.png)

![plate 2](ALL_COLOURS_220mm/preview_plate_2_colours_220.png)

**Single-colour printer:** open one file, load that filament and print. Then do the next file.
Every part is already in its print orientation, and no supports are needed.

**Multi-colour printer:** load the files of one plate at once as **one object with multiple parts**, then give each part
its filament. They share one layout, so each plate prints in one go.

- Bambu Studio / OrcaSlicer / PrusaSlicer: answer **Yes** to "load as a single object with multiple parts".
- Cura: select the plate's files and use **Merge** (Ctrl+Alt+G).

The tail crank's hole for the TT motor shaft (5.75 mm, 3.95 mm across the flats) allows for printed holes
shrinking, so it pushes on snugly. If it is still too tight, open it with a 5.5 mm drill turned by hand.

Made by `CAD/colour_parts.py`. To use other colours, edit `COLOUR` there and run it again.

The electronics carrier (`../NAFSAN_electronics_carrier.stl`, about 14 g) is not on these plates: print it on its own, in any colour.

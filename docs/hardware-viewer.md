# The Button hardware viewer

## Model sources

The interactive product view follows the current three-view artwork in `public/assets/edition-stories/screen.webp`, `reverse.webp`, and `glass-profile.webp`. Its presentation model uses the current website's 58 × 9 proportions, a silver enclosure, a dark circular glass face, and a flat rear face. These are visual presentation proportions, not verified physical dimensions or manufacturing specifications.

The supplied binary STL, `纽扣外壳环体.011.stl`, was inspected separately. It contains 15,740 triangles and 7,872 welded vertices in one watertight component. STL does not declare measurement units. Its native coordinate bounds are 71.03055 × 71.03054 × 19.42293, centered at `[111.20090, 10.61747, 22.37820]`.

## Original STL geometry

The original mesh is fully rotationally symmetric. It has no separately modeled controls, USB opening, lanyard hook, or magnetic accessory. It is a closed body with two circular central faces, not a complete engineering assembly.

Coordinates below are relative to the original mesh center:

| Surface | Z | Radius |
| --- | ---: | ---: |
| Larger flat face | +9.71147 | 28.45814 |
| Widest outer circumference | −0.3578 | 35.51527 |
| Recessed opposite central face | −6.8541 | 22.19687 |
| Lowest rounded rim | −9.71147 | 27.30743 |

The opposite central face is recessed approximately 2.8574 native units from the lowest surrounding rim. Absolute front/back labeling is not embedded in the STL. The larger flat face is a plausible screen-facing surface, but that identification is an interpretation.

Uniformly resizing the STL to a diameter of 58 would result in a thickness of approximately 15.8598, not 9. The presentation model is therefore rebuilt to the current artwork rather than described as an unchanged, dimensionally faithful import of this STL. Details visible in the current artwork but absent from the STL are illustrative presentation details.

## Branding

`public/assets/hardware/sugarat-stacked.svg` rearranges complete existing vector outlines from `public/assets/sugarat-wordmark.svg`. The `sugar` outlines form the upper line and `at` the lower left-aligned line. The asset has a transparent background, a `0 0 506 305` viewBox, and no raster tracing, clipping masks, or external font dependency. Original counters are retained through the even-odd fill rule.

Branding and the `Design, Craft, Code · SugarAt.ai` inscription belong to the hardware surface and should move with the model, not remain fixed as screen overlays.

## Scope

This is an interactive visual product reference. It is not machining CAD, a manufacturing drawing, an internal assembly validation, or a confirmation of final physical dimensions. The existing supplied STL is preserved as source evidence; dimensional differences are not resolved by silently flattening its Z axis.

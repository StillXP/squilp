# 0077: Button's Figma component

Status: Accepted · Date: 2026-12-10

## Context

Button needs a Figma page and a Code Connect template before it reaches Beta (0072, 0074, 0076). It is the first generated component with interaction states, icons at both ends and a loading state. Figma has no `:hover` or `:focus-visible`, and an `INSTANCE_SWAP` property cannot hide its icon by itself. Figma also does not carry a color into a swapped instance: the icon comes back in its own color. Building the page showed three more Figma behaviors. When a script binds a paint or effect again with the same variable, the node keeps the base value the script passed in. A drop shadow draws nothing around a frame without a fill. Setting a mask on an instance is undone when the instance is swapped.

## Options considered

- **States:** a `state` variant (default, hover, pressed, focus), alongside `disabled` and `loading` variants; or only the states code has as props, leaving hover, pressed and focus out of Figma.
- **Icons:** an `INSTANCE_SWAP` and a show `BOOLEAN` at each end; or a variant per icon, which 29 icons rule out.
- **Icon color:** an override on the nested icon, which a swap loses; or the icon as a mask over a rectangle in the text color, so the swap changes only the shape.
- **Focus ring:** drop shadows, which draw only around a filled button; or an outline rectangle with the web ring's geometry.

## Decision

- **Variants:** `variant` × `size` × `state` (default, hover, pressed, focus), plus `disabled=true` and `loading=true` drawn only with `state=default`. That makes 72 variants: 4 × 3 × 6. Code gets hover, pressed and focus from the pointer and keyboard, so `state` is Figma only. The Props table says so.
- **Properties:** `children` (text), and at each end `showIconStart` / `showIconEnd` (boolean) with `iconStart` / `iconEnd` (instance swap, preferring the 29 `Icons/<name>` sets). Loading hides both icons and draws an arc in the text color where `iconStart` was, as code does.
- **Icon color:** each icon is a frame holding a mask frame, which wraps the swapped `Icons/<name>` instance, and a rectangle filled with the variant's text color. The mask sits on the wrapping frame, so a swap keeps it.
- **Focus ring:** a `focus ring` rectangle that stretches with the button. It is placed two `border.width.thick` widths outside the button, with a `border.width.thick` stroke in `color.border.focus` and the control radius plus that offset. This matches the web: an outline the width of `border.width.thick`, offset by the same width.
- **Prototype:** each default variant changes to hover on hover, and hover changes to pressed on press.
- **Paints and effects start from the variable's resolved value** in its collection's default mode, so a rebound node is drawn correctly. This applies to every generated page.
- **`fullWidth`** is the instance's horizontal sizing (Fill container), not a property. `onPress` and `type` are not in Figma.
- **Code Connect:** the template reads `variant`, `size`, `disabled`, `loading` and the text. When an end's show toggle is on, it adds that end's swapped icon name. It leaves out the defaults.

## Consequences

- Icon button, Button group and other controls with icons reuse the mask and focus ring helpers in `components.js`.
- The ring's offset and radius are numbers worked out from tokens when the script runs, not bound variables. A change to `border.width.thick` or `radius.control` reaches Figma on the next run of the page script, not through the token sync alone.
- A designer swapping an icon gets the button's color with no extra step. Recoloring the icon means changing the variant, not the icon.

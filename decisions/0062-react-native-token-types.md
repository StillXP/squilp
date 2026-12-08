# 0062: Type declarations for the React Native theme

Status: Accepted · Date: 2026-12-08

## Context

The tokens build writes the React Native theme as one JavaScript object, `@squilp/tokens/react-native`, with no type declarations. TypeScript infers its values as plain numbers and strings, so a text style's font weight reads as any number, where React Native's style types want 100 to 900. The native smoke story casts text styles to `TextStyle` to get round it (0061), and Text and Heading would need the same cast. The foundations are locked (0056), so token names and values cannot change without a decision record.

## Options considered

- Write a `tokens.d.ts` beside `tokens.js`, from the same object, so each value keeps its literal type.
- Write font weights as strings, such as `"700"`. This changes token values, and types nothing beyond font weight.
- Keep a cast in each component.

## Decision

The tokens build writes `dist/react-native/tokens.d.ts` from the same JSON as `tokens.js`, declared as the type of the default export. TypeScript reads each value as its literal type, so a font weight is `700` and a color is its exact hex string. The `react-native` export lists the file under `types`. A test checks that the declarations match the theme. No token name or value changes. The smoke story's cast comes out.

## Consequences

- Text styles from the theme fit React Native's style types, so components use them as they are.
- The declarations name exact values, so a type that copies one theme value is too narrow for another. A component that takes a token value as a prop types it from the theme's keys or with React Native's own types, not from one value.
- `@squilp/tokens` gets a patch release (0025).

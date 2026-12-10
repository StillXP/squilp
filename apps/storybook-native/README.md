# Storybook for React Native

React Native stories on a real device or emulator, with Storybook's on-device UI (decision records 0018 and 0061). Web stories live in `apps/storybook`.

```sh
pnpm --filter @squilp/storybook-native dev        # starts Metro; scan the QR code with Expo Go
pnpm --filter @squilp/storybook-native android    # opens the running Android emulator
pnpm --filter @squilp/storybook-native typecheck
```

Build the workspace first (`pnpm build`), because the stories read the built tokens.

- **Expo Go:** the app uses only modules that Expo Go has, so it runs on the iPhone with no Apple Developer account (0024).
- **Controls and actions** are built into the on-device UI. Open the panel from the bottom bar.
- **Color modes:** stories follow the device's light or dark setting. A story can fix one with `parameters: { colorMode: 'high-contrast' }`.
- **Stories:** component stories sit beside their components, as `packages/react-native/src/components/<Name>/<Name>.stories.tsx`, and import the source, as on the web (0067). Metro retries a relative `.js` import without the extension, because the sources use `.js` for tsc. The preview wraps every story in `SquilpProvider` with the story's color mode (0070). This app's own `src/` keeps the `Foundations/Smoke` story.
- **`.rnstorybook/storybook.requires.ts`** is generated when Metro starts. Commit it when it changes, so the typecheck sees the new stories.
- **Tests** don't run here. React Native Testing Library runs in `packages/react-native` with `pnpm test`.

## Docs screenshots

Screenshots are taken by hand for now (0024, 0061). Each component page shows one per platform, in light and dark.

1. Run `pnpm build`, then `pnpm --filter @squilp/storybook-native dev`.
2. **iPhone:** open the app in Expo Go. **Android:** start the emulator from Android Studio's Device Manager (a Pixel on the latest Android release), then press `a` in the Metro terminal.
3. Open the component's Variants story and close the on-device panel, so only the story shows.
4. Set the device to light mode and take a screenshot, then dark mode and another. On the emulator, use the camera button in its side toolbar.
5. Crop away the status bar and save the images as PNG, named as below.

```
apps/docs/src/assets/screenshots/<component>/<story>.<ios|android>.<light|dark>.png
```

For example, `button/variants.ios.dark.png`. `<component>` is the component's metadata id, and `<story>` is the story name in kebab case.

Retake a component's screenshots when its look changes.

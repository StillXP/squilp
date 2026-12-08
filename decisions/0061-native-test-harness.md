# 0061: The native test harness

Status: Accepted · Date: 2026-12-08

## Context

Phase 3 sets up on-device Storybook and React Native Testing Library before wave 1, and captures iPhone and Android emulator screenshots for the docs. 0018 chose both tools and keeps React Native out of web Storybook. 0024 takes iOS screenshots on the iPhone, by hand for now. 0016 says Squilp's apps use Expo, and that `@squilp/react-native` works in any React Native app. None says where on-device Storybook lives, which runner React Native Testing Library uses, how screenshots are taken and stored, or which on-device UI and addons Storybook uses.

## Options considered

- Where Storybook lives: a new Expo app, `apps/storybook-native`; inside `apps/scorekeeper`, with a toggle between Storybook and the app; or inside `apps/storybook`, with a Metro config beside the Vite one.
- Test runner: Jest with `jest-expo`, Expo's preset; or Jest with `@react-native/jest-preset` and our own mocks. React Native Testing Library 14 needs Jest, so Vitest was not an option.
- Screenshots: by hand, following a written procedure; a script that takes Android screenshots with adb; or Maestro flows on both platforms.
- On-device UI: Storybook's full UI, which needs bottom-sheet, Reanimated and Gesture Handler; or the lite UI, which needs only Safe Area Context.
- Addons: controls and actions; none for now; or controls, actions and backgrounds.

## Decision

- **Storybook:** a new Expo SDK 58 app, `@squilp/storybook-native` in `apps/storybook-native`, that only runs stories. It uses only modules that Expo Go has, so it runs on the iPhone without an Apple Developer account (0024). Only its own `src/` loads for now, with a `Foundations/Smoke` story that mirrors the web one (0060). Stories follow the device's light or dark setting, and a story can fix a mode with a `colorMode` parameter.
- **Packages,** pinned exactly, at the versions Expo SDK 58 pins: `expo` 58.1.1, `react` 19.3.0, `react-native` 0.88.1, `@storybook/react-native` 11.0.1 with `storybook` 11.0.3, `@gorhom/bottom-sheet` 5.2.14, `react-native-reanimated` 4.7.1, `react-native-worklets` 0.13.0, `react-native-gesture-handler` 3.3.0, `react-native-safe-area-context` 5.11.1, `react-native-svg` 15.16.0, `@react-native-async-storage/async-storage` 2.2.0, `@react-native-community/slider` 5.2.1 and `@react-native-community/datetimepicker` 9.2.1.
- **On-device UI:** the full UI. Controls and actions are built into Storybook for React Native 11, so they need no addon packages. Backgrounds is built in too, but stories use the color modes instead. Telemetry is off, as on the web.
- **Tests:** React Native Testing Library 14.1.1 runs on Jest 30.5.2 with `jest-expo` 58.0.16, in `packages/react-native`, as dev dependencies with `@react-native/jest-preset` 0.88.1, `test-renderer` 1.3.3, `@jest/globals` 30.5.2, and `expo`, `react` and `react-native` at the versions above. Expo stays out of the package's dependencies, so apps without Expo can still use it (0016). `pnpm test` runs it, so CI does too. A harness test checks role and name queries, presses, and elements hidden from assistive tech, until components arrive.
- **Screenshots:** taken by hand, following the procedure in `apps/storybook-native/README.md`: the Variants story on the iPhone and on an Android emulator (a Pixel on the latest Android release), in light and dark. They are saved as `apps/docs/src/assets/screenshots/<component>/<story>.<ios|android>.<light|dark>.png`.
- **Build scripts:** `@parcel/watcher`, which Jest uses, keeps its install script off in `pnpm-workspace.yaml`, as esbuild does (0060). The script only builds from source when the platform package with the prebuilt binary is missing.

## Consequences

- The workspace has two React versions: 19.3.0 for React Native, which Expo pins, and 19.3.1 for the web.
- Android screenshots need Android Studio and an emulator on the owner's PC. iOS screenshots need only the iPhone and Expo Go.
- Screenshots go stale when a component's look changes, and nothing checks them. A script or Maestro is the next step when there are too many to take by hand, as with GitHub's macOS runners in 0024.
- CI does not run on-device Storybook or bundle the app. `typecheck` runs only when someone runs it.
- The React Native token theme has no type declarations, so a text style's font weight reads as any number. The smoke story casts text styles to `TextStyle` until the theme gets declarations.
- Storybook for React Native moves with Storybook's major versions, and its UI moves with Reanimated and Gesture Handler, so Expo SDK upgrades need a look at all three.

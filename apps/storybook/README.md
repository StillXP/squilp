# Storybook

Web stories with axe checks and Chromatic visual tests, within the snapshot budget (decision records 0019 and 0060). React Native components stay out (0018); their stories are in `apps/storybook-native` (0061).

```sh
pnpm --filter @squilp/storybook dev    # http://localhost:6006
pnpm --filter @squilp/storybook build  # into storybook-static/
pnpm --filter @squilp/storybook test   # every story in Chromium, with axe
```

The first `test` needs Chromium: `pnpm --filter @squilp/storybook exec playwright install chromium`.

- **Tests:** the Vitest addon runs each story as a browser test, with its play function and axe. An axe violation against WCAG 2.2 AA fails the test.
- **Color modes:** the toolbar sets `data-color-mode` to light, dark or high contrast. A story can fix one with `globals: { colorMode: 'dark' }`.
- **Chromatic:** snapshots are off by default. Each component's variants story turns them on, with light and dark modes:

  ```ts
  parameters: {
    chromatic: {
      disableSnapshot: false,
      modes: { light: { colorMode: 'light' }, dark: { colorMode: 'dark' } },
    },
  },
  ```

  CI runs Chromatic with TurboSnap when tokens, core, react or Storybook change. It needs the `CHROMATIC_PROJECT_TOKEN` secret.
- **Stories:** only `src/` loads for now, with the `Foundations/Smoke` story. Where component stories live is decided with the first component.

# 0132: The scorekeeper app

Status: Accepted, where the app lives superseded by 0137 · Date: 2026-12-14

## Context

0015 makes a small Expo scorekeeper app Squilp's first native product: enter scores offline, sync when back online, built only from Squilp. It proves the plan's live and network states. 0016 says apps use Expo. Nothing said where scores sync to, how the app moves between screens, or how it stores points and knows it is offline. VolleyXP's backend is not in this repo.

## Options considered

- **Where scores sync:** a stand-in server inside the app, which can be made unreachable or made to refuse a send; VolleyXP's real API, which needs its details and test credentials and ties the app to VolleyXP's releases; or postponing the app, which 0015 allows.
- **Screens:** Expo Router; or one screen with Squilp's Tabs or Bottom navigation and no router.
- **Storing points:** AsyncStorage, already in the native Storybook; or SQLite, which is more than a list of points needs.
- **Knowing the connection:** NetInfo; or only whether sends succeed.

## Decision

The owner chose the recommended option for each.

- **A stand-in server first,** in `src/server.ts`, behind a `Server` interface that VolleyXP's API can take over later. It answers after a short wait, can be turned off, and can refuse the next send. It stores each point once, however many times it is sent.
- **Dependencies,** pinned to the versions Expo 58 supports:
  - Expo Router 58.0.34, with the packages it needs: expo-linking 58.0.17, expo-constants 58.0.16 and react-native-screens 4.30.1. react-native-safe-area-context 5.11.1 is already in the native Storybook;
  - `@react-native-async-storage/async-storage` 2.2.0 for the points;
  - `@react-native-community/netinfo` 12.0.1 for the connection.

  All are in Expo Go, so the app runs on an iPhone without an Apple Developer account (0024).
- **Points, not scores.** The app stores each point and undo with an id, in order, before it counts as entered, and works the score out from them. So a score entered offline adds up the same everywhere, and sending again never counts a point twice.
- **Offline** means no connection, or a send that could not reach the server. Points wait on the phone and are sent in order when the connection returns, or every 10 seconds while the server cannot be reached. A refused send waits for the scorer's Try again.
- **The states** follow the plan's Live and network states pattern: a Live badge, each point announced politely, a warning banner when offline, a toast when the scores are sent, a danger banner with Try again when a send is refused, and the last loaded matches with their time and Refresh when they could not be loaded.
- **Built only from Squilp:** every screen uses `@squilp/react-native` components and the theme's tokens, loaded from source as the native Storybook does (0067).
- **Tests:** the app's `test` script typechecks, then runs Jest: the scoring rules, the queue, and the match screen online, offline, refused and undone.

## Consequences

- The offline pattern can be shown on any phone, with no backend.
- Moving to VolleyXP's API means a second `Server`, its sign-in, and the match list per scorer. The queue and the screens stay.
- The app is not published to the stores; it runs in Expo Go.

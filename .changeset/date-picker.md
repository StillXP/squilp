---
'@squilp/core': minor
'@squilp/react': minor
'@squilp/react-native': minor
---

Add Date picker at Alpha: a date people type, with a calendar beside the field (0142). `@squilp/core` also exports the calendar date functions behind it.

`@squilp/react-native` has a new peer dependency, `@react-native-community/datetimepicker`. Install it with `npx expo install @react-native-community/datetimepicker`, or with your package manager at version 9. It is native code, so an app that does not run in Expo Go needs a new build.

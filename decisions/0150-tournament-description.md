# 0150: Tournament admins write the description in Markdown, with a toolbar

Status: Accepted, its toolbar buttons superseded by 0152 · Date: 2026-12-22

## Context

The owner wants each tournament's admins to write whatever they want about it on the tournament page: rules, parking, what to bring. Tournaments already have a `description`, shown as one plain paragraph. A rich-text editor is a non-goal for Squilp's v1 (docs/plan.md), and neither repo had a Markdown or editor package.

## Options considered

- **The editor:** Markdown with Write and Preview tabs; the same with a toolbar that inserts the syntax; or a visual editor, such as Tiptap or Lexical, which goes against the non-goal and needs accessibility work on every platform. The owner chose the toolbar.
- **Images:** uploads to storage, such as Vercel Blob; links to images hosted elsewhere; or none for now. The owner chose none for now.
- **The toolbar's buttons:** words, or five new icons. Words need no new icons and read the same to everyone.
- **Phones:** formatted text on the web only for now, or on phones too, which needs a second renderer.
- **Reaching the selection:** see 0149.

## Decision

- The description stays in `Tournament.description`, now as Markdown, up to 5,000 characters. No database change.
- Two product components in `@volleyxp/react`, on the web only for now: **Formatted text field**, Squilp's Text area (0149) with a toolbar and Write and Preview tabs, and **Formatted text**, which shows Markdown in Squilp's text styles. Both are promotion candidates: nothing in them is volleyball's own.
- The toolbar is a Button group named "Formatting" with small tertiary Buttons: Bold, Italic, Heading, List and Link. Each wraps the selection, or inserts the syntax at the cursor, and returns focus to the field with the inserted text selected. Ctrl or Cmd with B, I and K do the same as Bold, Italic and Link.
- `react-markdown` renders, with no plugins and without raw HTML. It keeps paragraphs, bold, italics, headings, bullet and numbered lists, quotes and links; anything else, such as images, shows as its text. Headings start one level under the section's own heading, and links open in a new tab, said as such, through Squilp's Link.
- Phones show formatted text later, with its own decision on a renderer.

## Consequences

- Admins learn a little Markdown; the toolbar and Preview make that easy, and a description written before this reads the same.
- Images wait for a decision on where they are stored.
- The phone app shows no description until formatted text comes to React Native.

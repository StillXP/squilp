# 0169: A tournament has one image, stored in Supabase, and the home page shows tournaments as cards with it

Status: Accepted · Date: 2026-12-29

## Context

The home page listed tournaments as text. The page designs have a picture in the sidebar (0155), but the app had nowhere to store one, and 0150 left image storage undecided.

## Options considered

- **The card:** the image on top with the status below it; the status on the image; or a small image beside the text, which crops the wide picture to a square.
- **Storage:** Supabase, where the database already is; Vercel Blob, one more service to manage; or a pasted link, which breaks when the picture moves.

## Decision

- **One image per tournament,** in its sidebar, across the top of its page on phones, and on its home page card.
- **The card has the image on top with the status Badge in its bottom left corner.** Without an image it shows a plain panel with a calendar icon.
- **The home page groups cards** into Live now, Coming up and Past.
- **Images are stored in a public Supabase bucket,** written only by the server, for the tournament's owner. The browser crops the picture to 2:1 from its middle, shrinks it and saves it as a JPEG, which also drops the location a phone writes into photos. No new package.

## Consequences

- Anyone with an image's link can see it.
- Organizers can't choose the crop yet.
- The image field stays hidden until the app has Supabase's address and secret key.
- Images inside a description still wait for their own decision (0150).

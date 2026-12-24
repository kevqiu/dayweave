# Sign-in and auth

Moved from `CLAUDE.md`.

- **The sign-in screen leaves out its last line, and the avatar gained a
  menu.** `SignIn.dc.html` ends with *Someone sent you a link to look at?
  **Open it without an account***. That is the door for a view-only share link
  (§5), and `trip_share_links` is a table with no API and no way to make one —
  so the words describe a door that is not there. A person who was sent a link
  would also have opened the link rather than arriving at this screen, so the
  line has nothing to do from here even once the door exists. It comes back
  when share links do.

  Going the other way: `Trips.dc.html` draws the header avatar as a `<button>`
  in the terracotta reserved for you, and no artboard draws what it opens. An
  app you can sign in to and not out of is not finished, so it opens a menu
  with the account's email, a Theme group (*System*, *Light*, *Dark*), *Settings*
  and *Sign out* — built like the stop's kebab rather than like the trip menu,
  because it is a dropdown on a control and not a layer over the screen. The
  theme choice is saved on the device only (see `docs/settings.md`).

  The `G` is Google's own mark now, in `icons.ts`. §5 called the artboard's
  dashed circle a placeholder and said Google ships the real one, so the
  dashed ring went with the placeholder — a border drawn around their logo is
  a restyling of it, which their branding terms do not allow. It is the one
  icon in `icons.ts` that takes no colour, for the same reason. The words are
  theirs too: *Continue with Google*, never *Connect with*, which is not on
  their permitted list.

- **The sign-in screen is one button and it goes to Google.** §5: no email
  form, no password, no second provider. The button reads **Continue with
  Google** because Google's sign-in branding permits a fixed set of strings and
  that is one of them, and the `G` beside it is Google's own four-colour asset
  rather than the artboard's dashed placeholder, which §5 already calls a
  placeholder. The scopes are `openid email profile` and nothing else, which is
  what the line under the button promises and why Drive is a later, separate
  consent.

  The divider and *Open it without an account* under it are left out for the
  same reason the share-link switch is: that is the view-only door, and it is
  not built.

  **The button posts rather than links.** Better Auth answers
  `/api/auth/sign-in/social` with the URL to send the browser to instead of
  redirecting the fetch, because a redirect followed by an XHR lands Google's
  consent screen inside a `JSON.parse`. So the button is a `<button>` that posts
  and then sets `location.href`, and it says *Taking you to Google…* while it
  waits.

  **Signing in keeps the trips a browser was already carrying.** A browser that
  made trips before there was a door brings them through it rather than meeting
  its own trips as a stranger — `adoptDevIdentity` moves everything the old
  `yvr_dev_uid` id touches, in one batch.

  **That adoption happens on the way out of the callback, not on the next
  `/api` call**, and the difference is a window. If it waited for the first API
  request, a browser could sign in, stop, and leave the cookie's trips still
  owned by `dev_…` — and a second Google account waving the same cookie would
  take them. It is spent by the sign-in that proves the browser, and the cookie
  is cleared on the way past. A cookie anybody can write must never open an
  account, and this one cannot: it only ever adds trips to a session that
  already exists.
- **Sign-in is Better Auth, and `src/worker/auth.ts` is the whole of it.**
  §5 asked for it, a branch hand-rolled the flow instead, and it went back —
  the reasoning is in §5. Two things worth knowing about the configuration:
  the session lookup is **KV in front of D1, not KV instead of it**, because KV
  is eventually consistent and a read that misses its own write is a person
  bounced back to the sign-in screen; and the D1 binding goes in raw, with no
  Drizzle and no adapter package, because Better Auth's Kysely adapter
  recognises a D1 binding on its own.

  **Better Auth owns `user`, `session`, `account` and `verification`**, and
  migration 0003 is its own generated SQL, copied verbatim. Do not edit those
  tables by hand: regenerate. `usersById` is the **only** place this app reads
  `user` at all — everywhere else a person is an id on a row.

  **`basePath` is `/api/auth`, and that is a deployment fact, not a
  preference.** The two redirect URIs registered with Google are built from it
  (INFRA.md item 4). Changing it breaks sign-in in production with nothing
  failing in a test.

  **One `/api` route answers signed out**, and only one: `/api/invite/pending`.
  A sign-in screen reached by following Mika's link has to be able to say who
  invited you and to what, and `/api/trips` cannot tell it — that call is the
  401 that put the screen up. It reveals a trip name and a first name to
  whoever holds the token, which is exactly what the person who sent the link
  meant to tell them.

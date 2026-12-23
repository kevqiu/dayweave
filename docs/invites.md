# Invites and membership

Moved from `CLAUDE.md`.

- **An invite is a link, not an email.** `Members.dc.html` draws an address
  field over a Send invite button, and there is no email service behind it —
  adding one so four friends can be told about a trip is a whole dependency
  for one sentence. So the screen makes **one reusable link per trip** instead,
  and whoever is inviting sends it however they already talk to that person.
  The artboard's own *Anyone with the link* card is what carries it, switch and
  copy row and all.

  **That card is drawn for the view-only share link, and it governs the invite
  link instead.** The read-only door (§5, `trip_share_links`) is a separate
  thing and is not built, so its switch would be furniture with nothing behind
  it; the switch that is there turns the invite link on and off, which is the
  explicit revoke §5 puts in place of an expiry. The second line under it says
  which door it is: *can join the trip and edit it*.

  The email field, the *Send invite* button and the *INVITED, NOT YET JOINED*
  list all go with it. Nobody is invited-but-not-listed in a link model: you
  either hold the link or you are on the trip.
- **Following a link joins nobody.** `/i/<token>` puts the invite in the
  visitor's session and hands them the app. Being enrolled on a trip by
  clicking a URL, before you have seen what it is, is not an invitation. The
  yes is the **Join** button on the card `Trips.dc.html` draws, and a browser
  with no account keeps the invite through signing in — which is what the
  `yvr_invite` cookie is for, and why it is a cookie rather than a query string
  that the round trip to Google would drop.

- **Membership is enforced, not just documented.** §5 has always said
  membership IS the permission, and until there was somebody to invite nothing
  checked it. Every trip and stop route does now.

  **A trip you are not on answers exactly as a trip that does not exist does.**
  404, never 403: there are no roles, so there is no "you may not" to report,
  and a 403 would confirm to a stranger holding an id that it names a real
  trip. The writes that never load a row say the same thing as a `WHERE`
  clause instead — see `ON_A_TRIP_OF_MINE` — so saving a note does not grow a
  round trip to check.

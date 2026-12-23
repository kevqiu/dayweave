# Optimistic writes

Moved from `CLAUDE.md`.

## Writes are optimistic

An edit applies to the screen first and goes to the network behind it. Saving a
note closes the sheet and shows the text immediately; the write follows. PLAN.md
§2 makes this the shape of every edit, because this gets used on hotel wifi and
in basements, and a round trip is the slowest part of typing six words.

**Two writes are not optimistic, and both are the same reason.** Turning the
invite link on has nothing to put on the screen until the Worker mints the
token, and Join has nothing to show until the trip it hands back has been read.
A write whose whole result comes from the server cannot be applied first.

**The re-read that follows a write is made once, by the last write to land.**
Each write used to re-read the trip as it landed, so three quick edits made
three reads, and each read put the screen back to what the server had said at
that moment — undoing for a beat the edits still in the air behind it. Now a
read is only owed while anything is in flight, a read overtaken by a newer one
or by a new write is thrown away, and one that lands under a drag waits for the
drop (`writeSettled`, `refreshTrip`, `flushRefresh` in `client.ts`).

**A place added from search has a provisional id, `pending_…`, until the
server answers**, and anything done to it before then — a drag, a tick, a note
— is posted to the real one: `post` waits on the add for it. Posting the
provisional id is what put *That did not move: no such stop* on the screen.

When a write fails the screen goes **back to what it said before** and a notice
in the palette says why. No artboard draws that notice — §4g settles on
last-writer-wins and never shows a conflict — but a write that failed outright
still has to be admitted rather than silently dropped.

**The notice goes by itself after five seconds**, and at a desk it is a card in
the bottom-right corner as wide as its words, not a bar across the window. A
notice that reports something that worked — Smart Plan's count — is drawn in
ink rather than the rust of a failure (`inform` in `client.ts`).

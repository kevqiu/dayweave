# Design tokens

Moved from `CLAUDE.md`.

## The tokens, taken from the artboards

Implemented in `src/worker/ui/tokens.ts`. Change them there and nowhere else.

**Frame**: the phone artboards are all `375 x 667`, `overflow: hidden`. On a
real device the frame fills instead, and the threshold for that is **779px
wide or 700px tall**, not the 420 it used to be: an iPhone Pro Max is 430 CSS
pixels across and 932 down, so it matched neither half of the old query and
got the artboard floating in the middle of the screen. 779 is one below the
width at which the Planner's grid starts working, so the phone layout and the
filling agree about what a phone is.

**Type**: `Newsreader` (serif) for trip names, screen titles and section
headings. `Figtree` for everything else. Both from Google Fonts, weights
400/500/600/700. Body sizes run small and specific: 13.5px row titles, 12.5px
day labels, 11px chips, 10.5px and 9.5px for the grey secondary lines.

**Surfaces**: `#FBF6EE` page, `#FFFCF6` raised card, `#F6EFE2` selected or
highlighted row, `#F0E9DC` and `#EFE8DB` the map ground.

**Ink**: `#33302B` primary, `#6B645B` secondary, `#9A9184` and `#A8A093` the
grey lines, `#A0978A` the smallest meta.

**Lines**: `#F1E9DA` the light divider, `#E9DFCE` and `#E4D9C5` borders,
`#EFE6D6` the sheet's own edge.

**Accent**: `#C4826A` is the terracotta used for the caret, the user avatar and
the bias circle. `#A8663C` is link text.

**Avatars** are dealt terracotta, blue, violet, mauve **in the order people
joined the trip**, which is the order every artboard draws them in and the only
way two people are certain to be different circles. A hash of the id was fine
while a trip had one person on it; it stopped being fine the moment an invite
could be accepted. `peopleOfTrip` deals them, and it is what every avatar on a
trip screen reads — the members in the bar, the author on a stop, your own
circle, and the inviter's on the pending card. The hash survives only for
someone with no name and no place in a trip's join order.

**Status** (pin fill, PLAN.md §7): `#6F9A6B` today, `#E0B355` ahead,
`#BDB4A7` done. The rings around them are `#E4EEE1`, `#F8EECF`, `#EFE9DF`.

**Day colours** are a palette of eight, handed out in order, then a
golden-angle step past them for a trip longer than eight days. `dayColor` in
`tokens.ts` is the whole rule, and a day's colour is a person's to change
afterwards (see the day's pencil, below). The To be planned bucket is
`#94897A`, which is not in the palette.

This replaced a green-to-yellow ramp interpolated out of the four days
`Main.dc.html` pins exactly (`#3F6B4A`, `#57794C`, `#70864D`, `#8C8C4C`). The
first of those four is still the first colour of the palette, because it is the
green every artboard draws on day one and on the today pin. The other three are
gone, and deliberately: a ramp has one axis, and past about day six the step
between neighbouring days is smaller than the eye separates, so half of a
three-week trip came out the same olive. The eight are as far apart on the
wheel as the palette's register allows.

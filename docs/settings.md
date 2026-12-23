# Settings

Moved from `CLAUDE.md`.

- **The clock is a setting, and it only changes what is drawn.** Settings
  offers 24-hour (the default, and what every artboard draws) or 12-hour,
  saved on the device beside the units. Times are still stored and sent as
  `14:05`; `displayTime` in `client.ts` is the only thing that reads the
  setting. A 12-hour time is drawn as `2:05` with **no AM or PM**: on a trip
  the half of the day is never in doubt, and the 36px time column keeps the
  artboard's width. The time
  editor is hour, minute and AM/PM selects rather than `<input type="time">`,
  because a native time input draws the browser locale's clock whatever the
  setting says.

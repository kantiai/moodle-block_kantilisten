# Changelog

## 1.1.0 (3 January 2027)

The voice is now [Kanti Tiny 1.1.2](https://github.com/kantiai/kanti-tts/blob/main/CHANGELOG.md).

- **A smaller and lighter voice.** The fast file needs 1.9 MB of memory instead of 2.6 MB, and it is 332 KB instead of 357 KB. On an Apple M4 it is as fast as before. On an Intel Xeon it was a quarter faster in our test.
- The voice has not changed. The 50 reference sentences give the same samples as before.

## 1.0.5 (1 January 2027)

- **The licence fits Moodle.** Kanti AI now also offers the copy of the Kanti Tiny engine and voice in this package under the GPL, version 3 or later. Apache-2.0 stays valid beside it, and `NOTICE` names the parts that others wrote.
- **Browsers fetch the new voice after an update.** Until now a browser could keep the voice file of 1.0.2 for a while.
- The voice files are the same as in 1.0.4.

## 1.0.4 (1 January 2027)

The voice is now [Kanti Tiny 1.0.4](https://github.com/kantiai/kanti-tts/blob/main/CHANGELOG.md).

- **Short lines are right again.** The last version read some of them worse than the one before. `10-20kg` is "ten to twenty kilograms", a timer of `45:30` is "forty five thirty", and `the CPU's fan`, `Schedule IV`, "the sensor read 20 degrees" and "live album" sound right.
- **Counts are not fractions.** `Page 1/10` is "one of ten", and `Room 1/8` is "one eight". `5/8 inch` and `3/4in` are read as fractions.
- **Words that look like short forms.** "The answer is no. 3 tries left." keeps its "no", and "Call Max." stays a name.
- The voice has not changed. The 50 reference sentences give the same samples as before.

## 1.0.2 (1 January 2027)

The voice is now [Kanti Tiny 1.0.2](https://github.com/kantiai/kanti-tts/blob/main/CHANGELOG.md).

- **Much faster.** The voice uses the vector instructions of the processor, which today's browsers offer. In our test on a Mac it made speech at least seven times as fast as before. Where a browser does not have them, a second file does the work at about the old speed. It draws on [warp-tts](https://github.com/chuanqisun/warp-tts) by [Chuanqi Sun](https://github.com/chuanqisun).
- **Better reading.** Dates, times with seconds, ratios, fractions, math signs, prices, web and network addresses, units and more accented letters are read better. Prices and negative readings were contributed by [langrenlibai](https://github.com/langrenlibai). Accented letters were reported by [rxolve](https://github.com/rxolve), and network addresses, seconds and device initials by [gtxaspec](https://github.com/gtxaspec).
- The 50 reference sentences give the same samples as before.

## 1.0.1 (31 December 2026)

- First release.

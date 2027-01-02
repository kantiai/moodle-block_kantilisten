# Your course can read itself aloud

![A Moodle page with the Listen button, and what the student hears](preview.png)

Add one block to a course, and every page in it has a Listen button. Good for tired eyes, long texts and students who understand better when they hear it.

**[Hear the voice first](https://kantiai.com/?utm_source=moodle&utm_medium=listing)**: type any sentence and listen.

## Start

1. Download `block_kantilisten-1.1.0.zip` from the [latest release](https://github.com/kantiai/moodle-block_kantilisten/releases/latest).
2. In Moodle, open **Site administration, Plugins, Install plugins** and drop the file there.
3. In a course, turn editing on and choose **Add a block, Listen button (Kanti)**. To have it everywhere, open the block's settings and choose **Any page**.

## Why this one

- No account, no API key, no fee for each student.
- The speech is made in the student's browser. The text of your course goes to nobody, and the plugin stores nothing about anybody.
- The voice and its engine are one file of 332 KB. It loads only when somebody presses the button.
- Students can pause, continue and stop, also with the keyboard.

Moodle 4.5 to 5.3. English, one voice.

## How it is tested

Every change is installed in the real Moodle 4.5 and 5.3 and pressed in Chromium and Firefox: [test/in_browser.py](test/in_browser.py).

## Licence

The block is GPL-3.0-or-later. Kanti AI also offers the copy of the Kanti Tiny engine and voice in this package under the GPL, version 3 or later, and Apache-2.0 stays valid beside it (`LICENSE-VOICE`). `NOTICE` names the parts that others wrote, and `CMUDICT-LICENSE` has the notice of the dictionary. The source of the voice files is in [kanti-sdk 1.1.0](https://github.com/kantiai/kanti-sdk/tree/v1.1.0), in `engine` and `addons/core/wasm`. Made by [Kanti AI](https://kantiai.com/?utm_source=moodle&utm_medium=listing).

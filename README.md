<div align="center">

# Gift Visibility for Telegram

**Keep the gifts you love on your profile. Hide the rest in one go.**

[**Try the live prototype**](https://grrrrrej.github.io/telegram-gift-visibility/) · [Watch the concept film](https://grrrrrej.github.io/telegram-gift-visibility/media/concept.mp4) · [Watch the working demo](https://grrrrrej.github.io/telegram-gift-visibility/media/demo.mp4)

<a href="https://grrrrrej.github.io/telegram-gift-visibility/#gifts"><img src="media/preview.gif" width="384" alt="A bear, heart and diamond are selected individually. Select All expands the selection to 5,565 gifts before they are hidden."></a>

*Tap the preview to open the gift grid. No sign-in required.*

</div>

## Why this interaction?

Imagine you have 5,565 gifts and want to keep just three on your profile. Opening thousands of individual menus would take hours. Here you can **select all, tap the three you want to keep, and hide the other 5,562**. The gifts stay in your collection, so you can change your mind later.

The same controls work for a small edit. Two identical bears can have different visibility because selection follows each gift’s individual ID.

## See it in action

| Video | What to look for |
| --- | --- |
| [Concept film · 29 seconds](https://grrrrrej.github.io/telegram-gift-visibility/media/concept.mp4) | The proposed iOS interaction, from scrolling a large collection to hiding and restoring gifts. |
| [Working prototype · 38 seconds](https://grrrrrej.github.io/telegram-gift-visibility/media/demo.mp4) | A Chrome recording with automated pointer input. Watch the count change from 1 to 3, then 5,565. Guest View shows the result before the gifts are restored. |

## Try a selective change

Start with a fresh browser session in a private window, or use the restore instructions below if you have already hidden gifts.

1. Open [Gifts](https://grrrrrej.github.io/telegram-gift-visibility/#gifts). Hold the first bear marked **EL** for half a second. You can also press **Edit** and tap the bear.
2. Tap the heart at the top right and the diamond in the second row. The header reads **3 Selected**. You can still scroll and change the selection.
3. Press **Hide 3 Gifts**. Crossed eyes appear on those three cards. Their stickers play once under the icons.
4. Switch to **Guest View**. The count drops to **5,562 Gifts**. The second bear is still there.
5. Return to **Owner View**, select the three hidden cards and press **Show 3 Gifts**. Reload to check that your changes persist.

[View the three-gift selection at full resolution](https://grrrrrej.github.io/telegram-gift-visibility/media/selection.png)

## How selection behaves

| Situation | Result |
| --- | --- |
| Tap a gift outside selection mode | Play its sticker once. |
| Tap a selected card | Remove that gift from the selection. |
| Press **Select All** | Include the entire collection, even cards far outside the viewport. |
| Select public and hidden gifts together | **Hide** counts only gifts that are still public. Hidden gifts stay hidden. |
| Select only hidden gifts | The action changes to **Show**. |
| Press **Done** or **Escape** | Leave selection mode without changing visibility. |
| Hide every gift | Guest View shows an empty collection. Owner View retains every card. |

**Restore the full collection.** In Owner View, press **Edit → Select All**. If the button says **Show 5,565 Gifts**, press it. For a partially hidden collection, first hide the remaining public gifts, then repeat **Edit → Select All → Show 5,565 Gifts**.

## Implementation

This is an independent browser prototype using a simulated collection. The profile and posts provide visual context. The gift grid, selection, visibility changes and guest preview run in the browser. No Telegram account is connected, and Guest View only simulates the public profile.

- [Selection model](model.js) stores selected and hidden IDs in separate sets. Changes are applied before the visual transition, so scrolling away cannot interrupt them.
- [Grid and gestures](app.js) render nearby rows on demand. A long press enters selection mode. Moving a finger cancels the hold so ordinary scrolling remains available.
- [Motion and layout](style.css) give selected cards a blue outline and a checkmark. The interface respects reduced-motion preferences.
- [iOS integration notes](IOS_INTEGRATION.md) cover native gift references, pagination, permissions and recovery from partial updates. Native integration remains future work.

Visibility is stored in localStorage for the current browser and origin. If storage is unavailable, changes last for the current session. A private window lets you experiment independently of your saved collection.

## Run locally

[Download the project ZIP](https://github.com/grrrrrej/telegram-gift-visibility/archive/refs/heads/main.zip), extract it and open **index.html** in Chrome. The assets and player are bundled. No build step is required. For consistent storage across reloads, serve the folder from a local web server.

## Verify the behavior

Run these commands from the project directory with Node.js. The browser test requires Chrome.

~~~sh
node --test tests/model.test.cjs
npm install --no-save playwright-core@1.66.1
node tests/touch.cjs
~~~

The [model tests](tests/model.test.cjs) cover independent selection, mixed visibility, cancellation and unavailable storage. The [touch test](tests/touch.cjs) uses a fresh mobile browser context. It checks persistence after reload, guest filtering, restoration of three gifts, selection across distant rows and the full hide/show cycle.

To check the deployed version, run the same browser test against GitHub Pages.

~~~sh
node tests/touch.cjs https://grrrrrej.github.io/telegram-gift-visibility/
~~~

---

Concept by [@grrrrrej](https://github.com/grrrrrej) · Sticker playback with [Lottie Web](vendor/LICENSE.md) · Independent project unaffiliated with Telegram.

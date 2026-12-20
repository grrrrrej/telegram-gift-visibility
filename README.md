# Gift Visibility for Telegram

Choose exactly which gifts appear on your profile. Hold one gift, tap a few more, then hide or show them together. Select All is optional.

[Watch the concept film (1080p)](media/concept.mp4) · [Watch the working prototype](media/demo.mp4)

<img src="media/selection.png" width="420" alt="Three gifts selected with separate Select All and Hide 3 Gifts controls">

## Try it

Download the ZIP from the green Code menu, extract it and open index.html in Chrome. All assets are included. No build, login or network access is required. For a stable storage origin, serve this directory on localhost.

1. Open Gifts. Hold the first bear for half a second, or press Edit and tap it.
2. Tap the heart and the diamond. Tap again to deselect. Done or Escape cancels the selection.
3. Press Hide 3 Gifts. Guest View now contains 5,562 gifts. Return with Owner View.
4. Hold one hidden gift and tap the other two. Show 3 Gifts restores them.
5. For a bulk change, press Select All after selecting any gift. Repeat after hiding to restore the full collection.

The concept film illustrates the intended iOS motion. The separate prototype recording uses automated pointer input in Chrome with a visible cursor overlay. The app handles the actual events, counts and transitions. The video demonstrates three individual selections followed by Select All, guest preview and restoration.

## Scope

This is an offline web prototype with a simulated collection of 5,565 items. The profile and posts are visual context. Only the gift workflow is interactive. Guest View previews local filtering. It offers no server-side access control and changes no Telegram account. Browser storage is local to the origin and may be limited for file URLs. A storage failure leaves changes in memory for the session.

- model.js tracks stable IDs, selection, visibility and persistence. A mixed selection hides only currently visible gifts and shows the affected count on the button.
- app.js handles touch, mouse, keyboard and windowed rendering. Only nearby cards are mounted. Selection spans the whole collection.
- style.css supplies layout, selection feedback and reduced-motion support.
- assets contains the supplied design and sticker material. The bundled Lottie player is covered by vendor/LICENSE.md. 

## Tests

Run the following from the project directory with Node.js. The second test requires Chrome and playwright-core (tested with 1.66.1).

    node --test tests/model.test.cjs
    npm install --no-save playwright-core@1.66.1
    node tests/touch.cjs

The browser test uses a fresh context and covers a touch hold, individual taps, persistence across reloads, guest filtering and full restoration.

See [iOS integration notes](IOS_INTEGRATION.md) for native client considerations.

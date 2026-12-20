# Telegram iOS integration notes

These are design and engineering notes for a native port. The included executable is a browser prototype.

Reviewed [Telegram-iOS revision 4334a02](https://github.com/TelegramMessenger/Telegram-iOS/tree/4334a025cfdfcbf10ed5d98d5f07914797e7c19f).

- In PeerInfoGiftsPaneNode and GiftsListView, gate editing on ownership and visibility permissions. Carry the selected identities across cell recycling. Reuse the per-item StarGiftReference used by GiftsListView near line 700. Sticker IDs alone can collide across multiple gifts.
- In StarGifts.swift, inspect ProfileGiftsContext.updateStarGiftAddedToProfile(reference:added:) near line 3490 and its implementation near line 2436. Use added false for hiding and true for restoring. Separate pending state from confirmed server state.
- Select All must address the entire eligible collection. Resolve paginated data beyond the mounted grid. For large accounts, prefer a server-side bulk operation with explicit exclusions, a snapshot boundary and a returned affected count. Do not promise atomic delivery from per-item operations.
- If only single-item writes are available, use a bounded queue with cancellation, server-directed retry delays and progress. Reconcile failed IDs, refresh counts, and allow retrying only failed changes. Never send thousands of simultaneous updates.
- Validate permissions again on the server. Verify public results with a second account. Test pagination, interrupted requests, duplicate sticker artwork, new gifts arriving during selection, offline recovery, VoiceOver and Reduce Motion.

# Julia Must Play — first playable

**Design question:** Can one toddler and a handful of toys create the route-planning tension of tower defense, without combat or complicated controls?

The player defends playtime, not a building. Julia is never hurt. An open doorway is simply the beginning of her next adventure.

## Round

- One 5×5 rug. Julia starts in the middle; the exit is one step above the top center. The 60-second countdown starts on the first placement. Survive a tie.
- Three face-up cards. Eight toys in total, two of each kind. Shuffle two sets of four separately and concatenate them. This keeps the opening choices distinct while making the later hand depend on what the player keeps.
- Tap a card and any illuminated tile within its orthogonal range, excluding the starting tile. Tap the card again to cancel. No cost for browsing. Play immediately refills that hand slot while supplies last.
- Julia walks horizontally, then vertically at one second per square, then plays for the card’s duration. A star adds two seconds. Three distinct stars reroll at each commitment. Timing and movement are deterministic.
- One toy can wait ahead. Range for this placement is measured from Julia’s current destination, not her moving sprite. When play ends she heads straight to the queued toy. Otherwise she heads to the exit at 0.85 seconds per step. A new toy can still catch her until the instant she leaves.
- Backgrounding pauses a live round. Pause also explains the rules. Sound is opt-in. Win or lose, restart in one tap.

|Toy|Max steps|Play time|Decision|
|---|---:|---:|---|
|Teddy|1|5s|Reliable close distraction|
|Blocks|2|4s|Small repositioning|
|Duck|3|3s|Reach a star across the rug|
|Ball|4|2s|Long rescue or route change|

## Balance hypothesis

At full reach every card buys six seconds, so eight perfect walks alone give 48 seconds. Six star bonuses cover the remaining 12. A long final walk to the door or a calculated delay between toys can make up the difference. Spending the ball on an adjacent star may actually cost time. Save it for when a longer route matters.

The seeded simulation compares immediate random placements with maximizing walk plus play plus bonus, breaking ties away from the door. It checks strategic leverage, **not** the human win rate. In phone playtests, watch whether new players discover the queue, understand why a distant toy helps and feel tempted to risk a last-second rescue. Tune the star count or clock before adding any more systems.

## Scope

Portrait-first, static GitHub Pages from main at repository root. No accounts, progression, shop, ads or extra modes. game.mjs owns the simulation; art.mjs draws the room and sprites; app.mjs handles input, timing, feedback and browser lifecycle.

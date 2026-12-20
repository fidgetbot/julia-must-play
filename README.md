# Julia Must Play!

[Play on your phone](https://fidgetbot.github.io/julia-must-play/) · [Game design and tuning notes](SPEC.md)

One minute, eight toys and a toddler with her eye on the door.

Tap a toy, then a lit square on the rug. Julia walks one square per second, then plays for the time on the card. Stars add two seconds. Set up the next toy while she’s busy, or let her wander a little and lure her back at the last moment.

A standalone HTML, CSS and JavaScript game. No install, tracking, build step or third-party requests. Serve the root with any static HTTP server (e.g. `python3 -m http.server 8000`) and open localhost:8000. Run the rules tests with `node --test game.test.mjs`.

Original canvas pixel artwork. Jersey 10 and Nunito are bundled under the SIL Open Font License; see [Jersey](fonts/jersey-OFL.txt) and [Nunito](fonts/nunito-OFL.txt).

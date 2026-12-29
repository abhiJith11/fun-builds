# Fun Builds

Small apps for work, play and everyday decisions. Built with HTML, CSS and JavaScript. No build step or dependencies.

Run `python3 -m http.server 8095 --bind 127.0.0.1` from this folder and open http://127.0.0.1:8095/. Use Ctrl+C to stop.

- [Tumble](tumble/) estimates impacts with a local audio worklet. Bounces and simultaneous drops may distort counts. Check and edit or score manually.
- [Truck Race](truck-race/) turns a rough side outline into a paintable truck. Race points use a fictional formula. Optional browser speech recognition may process audio online. Use typed keywords or the sketch pad to stay local.

Games keep state in memory. Use fictional names for demos. Reloading clears the session.

Run `node tumble/test.js` and `node truck-race/test.js` to check the detector, parser, sketches and race rules.

## Adding apps

Give each app its own folder, use relative paths and link it from the home page. Keep personal files, recordings, real names, screenshots with private details and credentials outside this repository.

## Shared navigation and theme

Use brand.css after game styles and load brand.js inside the body. Match the body data-page value to the game ID in the pages list in brand.js. The logo and favicon share brand.svg. Navigation resolves from the script location so a project subdirectory works too. The leave-game dialog offers a separate tab after game edits. It does not save progress across reloads.

Use Manage players to add, remove or rename 2–6 players for the current game. In Truck Race press Enter or Apply after typing keywords. Draw it! opens the freehand editor. For a drag experiment give all drivers identical trucks and engine settings, then select Boxy, Standard and Sleek. Compare race speed and finish time. The airflow illustration and scoring are teaching aids, not simulated air measurements.

## Idea board

Use Add idea, then drag a card or change its status menu to move it from New through Building and Testing to Live. Each browser keeps its own copy in local storage. Cards are not synchronized across visitors or domains. Moving one to Live does not deploy software.

The initial examples are in `board.js`. Existing browsers keep their saved boards when examples change. Give a released app its own folder, a homepage card, a navigation entry and a working link. Test both the menu and drag controls, then reload to check persistence.

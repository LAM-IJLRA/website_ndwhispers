EDITING THIS PAGE

index.html  — All page text and structure, divided into commented sections.
styles.css  — Colors, typography and responsive layout.
audio.js    — The synchronized three-layer audio player; no dependencies.
media/      — Images, videos and audio with readable filenames.

Edit these files directly. There is no build step, framework, package manager,
database, external font service or tracking script.

The initial animation, scroll animations and background autoplay are removed.
Videos use standard browser controls. The gallery is a grid: click a photo to
open it at full resolution. Expandable sections use native HTML details.
Publication links, partner links and app-store links are retained.

PREVIEW
From this directory:
  python3 -m http.server 8767
Then visit http://localhost:8767/
The mixer needs HTTP because it loads audio with fetch. All other content
can also be viewed by opening index.html directly.

DEPLOY
Copy this directory to any static web server, including a subfolder.
All local URLs are relative. The original long page URL redirects to index.html
so there is only one copy of the page content to maintain.

The original archive is preserved in a sibling site-original-TIMESTAMP folder.

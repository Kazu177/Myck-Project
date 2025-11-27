# Campus Classroom

A lightweight, fully client-side classroom experience inspired by Google Classroom. Everything persists locally via `localStorage`, so you can explore features without any backend setup.

## Features

- **Class dashboard** – search and filter cards, click any class to open its stream.
- **Announcements & assignments** – post updates, publish assignments with due dates and points.
- **People & invites** – add classmates or teachers per class.
- **Schedule tracker** – append upcoming events to the shared schedule list.
- **Quick post dialog** – post to any class in a couple of clicks.
- **Local persistence** – all data survives page refresh while staying on your device.

## Getting started

1. Open `index.html` in a modern browser (Chrome, Edge, Firefox, Safari).
2. Use the **New class** button in the header to create or import classes.
3. Add announcements, assignments, people, and schedule items via the built-in forms.

### Resetting the workspace

If you want to start from scratch, clear the saved state from the DevTools console:

```js
localStorage.removeItem("campus-classroom-state");
location.reload();
```

## Tech stack

- Vanilla HTML, CSS, and JavaScript modules.
- No build step: deploy the folder to any static host (Netlify, GitHub Pages, Firebase Hosting, local IIS, etc.).



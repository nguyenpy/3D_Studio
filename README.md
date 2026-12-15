# Cozy Room Studio

A small Three.js music studio that lets you play local audio files inside an interactive 3D room.

## Requirements

- Node.js 18 or newer
- npm
- A modern browser with WebGL and Web Audio API support

## Installation

1. Clone or download this project.
2. Open a terminal in the project directory:

   ```bash
   cd /Users/admin/Downloads/music-studio
   ```

3. Install the dependencies:

   ```bash
   npm install
   ```

## Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Use the studio

1. Click **＋ SONGS** in the 3D room.
2. Select one or more local audio files.
3. Use the controls to play, pause, replay, or switch tracks.
4. Drag the scene to look around and use the mouse wheel to zoom.

The player accepts MP3 and other audio formats supported by the browser. Selected files are played locally in the browser and are not uploaded.

## Production build

Create an optimized production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## GitHub Pages deployment

This project deploys through `.github/workflows/deploy-pages.yml`. Push to the
`main` branch, then enable **Settings → Pages → Source: GitHub Actions** in the
GitHub repository. The workflow builds the Vite app and publishes `dist/`, so
the hosted site loads compiled assets instead of trying to load `/src/main.jsx`.

## Project structure

```text
src/main.jsx       Three.js scene, controls, and local audio player
src/styles.css     Page and canvas styling
public/music/      Optional location for project music assets
index.html         Application entry point
```

## Troubleshooting

- If playback does not start, click a studio control first. Browsers require audio to be started by a user gesture.
- If the 3D room is blank, use a current browser with WebGL enabled.
- To stop the development server, press `Ctrl+C` in the terminal.

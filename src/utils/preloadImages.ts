const INTRO = [
  './intro/panel_1.webp',
  './intro/panel_2.webp',
  './intro/panel_3.webp',
  './intro/panel_4.jpg',
];

const LATER = [
  './wallpaper.webp',
  './photos/desk.webp',
  './photos/street.webp',
  './photos/art.webp',
  './photos/matcha.webp',
  './clues/tech_demo.png',
  './clues/secret_clue.png',
  './porch/live.webp',
  './porch/frame1.webp',
  './porch/frame2.webp',
  './porch/frame3.webp',
  './porch/frame4.webp',
  './ending/panel_1.webp',
  './ending/panel_2.webp',
  './ending/panel_3.webp',
];

// Keeping the elements alive keeps the downloaded images in memory.
const held: HTMLImageElement[] = [];

const load = (src: string) =>
  new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
    held.push(img);
  });

/** Fetch every picture behind the title screen, the intro comic first. */
export const preloadImages = async () => {
  await Promise.all(INTRO.map(load));
  await Promise.all(LATER.map(load));
};

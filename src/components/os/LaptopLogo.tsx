import type React from 'react';

/** Paper plane mark for Maya's laptop: a message that was never sent. */
export const LaptopLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path d="M22 2 2 10.2l6.6 2.9L22 2Z" fill="#7dd3fc" />
    <path d="M22 2 8.6 13.1 9.4 21l3.5-5.9L22 2Z" fill="#0284c7" />
    <path d="M22 2 12.9 15.1l5.3 2.4L22 2Z" fill="#38bdf8" />
  </svg>
);

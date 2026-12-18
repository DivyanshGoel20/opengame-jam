/** Shifts thin rows sideways, so `.menu-type` tears like the UNSENT lettering in the key art. */
export const TearFilter = () => (
  <svg className="absolute w-0 h-0" aria-hidden="true">
    <filter id="menu-tear" x="-5%" y="0" width="110%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.002 0.22" numOctaves="2" seed="7" />
      <feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="A" />
    </filter>
  </svg>
);

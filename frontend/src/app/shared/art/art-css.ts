export const ART_CSS = `
  .canopy, .limb { animation: sway var(--t, 7s) ease-in-out var(--d, 0s) infinite alternate; }
  .canopy { --t: 11s; }
  @keyframes sway { from { transform: rotate(-1.1deg); } to { transform: rotate(1.3deg); } }
  .rays { animation: turn 70s linear infinite; }
  @keyframes turn { to { transform: rotate(360deg); } }
  .cloud { animation: drift var(--t, 50s) ease-in-out infinite alternate; }
  @keyframes drift { to { transform: translateX(var(--dx, 60px)); } }
  .bird { animation: flap 3.4s ease-in-out var(--dl, 0s) infinite alternate; }
  @keyframes flap { from { transform: translateY(0); } to { transform: translateY(-6px); } }
  .fall { transform: translate(var(--x), var(--y)); opacity: 0; animation: fall var(--dur, 12s) ease-in-out var(--dl, 0s) infinite; }
  @keyframes fall {
    0%   { opacity: 0; transform: translate(var(--x), var(--y)) rotate(0deg); }
    12%  { opacity: .9; }
    50%  { transform: translate(calc(var(--x) + 46px), calc(var(--y) + 150px)) rotate(130deg); }
    88%  { opacity: .9; }
    100% { opacity: 0; transform: translate(calc(var(--x) - 20px), calc(var(--y) + 300px)) rotate(260deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    .canopy, .limb, .rays, .cloud, .bird, .fall { animation: none !important; }
    .fall { display: none; }
  }
`;

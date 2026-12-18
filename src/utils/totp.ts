export function getPulseFeedTotp(nowMs: number = Date.now()): {
  code: string;
  formatted: string;
  secondsLeft: number;
} {
  const step = Math.floor(nowMs / 30000);
  const secondsLeft = 30 - (Math.floor(nowMs / 1000) % 30);
  let hash = (step ^ 0x5bd1e995) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 12), 0x297a2d39) >>> 0;
  // `^` yields a signed number; without `>>> 0` half the codes came out negative.
  const num = ((hash ^ (hash >>> 15)) >>> 0) % 1000000;
  const code = String(num).padStart(6, '0');
  return {
    code,
    formatted: `${code.slice(0, 3)} ${code.slice(3)}`,
    secondsLeft,
  };
}

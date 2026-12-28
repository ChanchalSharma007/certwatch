const HASH_OFFSET = 2166136261;
const HASH_PRIME = 16777619;
const HASH_RANGE = 2 ** 32;
const MIX_SHIFT = 16;
const MIX_PRIME_A = 0x21f0aaad;
const MIX_SHIFT_B = 15;
const MIX_PRIME_B = 0x735a2d97;

export function createVisitSeed(): string {
  return crypto.randomUUID();
}

export function unitFromKey(key: string, salt: number): number {
  let hash = HASH_OFFSET ^ salt;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, HASH_PRIME);
  }
  return (avalanche(hash) >>> 0) / HASH_RANGE;
}

// Spreads each input bit across the result so similar keys land far apart.
function avalanche(hash: number): number {
  let value = hash >>> 0;
  value ^= value >>> MIX_SHIFT;
  value = Math.imul(value, MIX_PRIME_A);
  value ^= value >>> MIX_SHIFT_B;
  value = Math.imul(value, MIX_PRIME_B);
  value ^= value >>> MIX_SHIFT_B;
  return value;
}

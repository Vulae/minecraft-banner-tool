// place files you want to import through the `$lib` alias in this folder.

export type ArrayValue<T extends readonly unknown[]> = T extends readonly (infer U)[] ? U : never;

const PRNG_ADD = 581193005652534981684437789663n;
const PRNG_MUL = 525833533212529942571578591903n;

// Permutation-based PRNG
export function prng(value: bigint, max: bigint): bigint {
    return ((value + PRNG_ADD) * PRNG_MUL) % (max + 1n);
}

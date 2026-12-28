/*
 * Adapted from https://github.com/stackedlol/ascii-sharks (MIT License)
 * Copyright (c) 2026 drewdi — see ./LICENSE for full license text.
 */

export interface Species {
  name: string;
  cruise: number;
  maxSpeed: number;
  minSpeed: number;
  weight: number;
  schoolSize: [number, number];
  spacing: [number, number];
  align: number;
  cohesion: number;
  jitter: number;
  mill: number;
  verticalDrag: number;
}

export const SPECIES: Species[] = [
  {
    name: "sardine",
    cruise: 24,
    maxSpeed: 46,
    minSpeed: 12,
    weight: 3,
    schoolSize: [8, 14],
    spacing: [1.8, 1.1],
    align: 1.6,
    cohesion: 1.6,
    jitter: 28,
    mill: 45,
    verticalDrag: 0.5,
  },
  {
    name: "anchovy",
    cruise: 30,
    maxSpeed: 54,
    minSpeed: 14,
    weight: 3,
    schoolSize: [10, 16],
    spacing: [1.5, 1],
    align: 3.2,
    cohesion: 0.45,
    jitter: 20,
    mill: 0,
    verticalDrag: 1.4,
  },
  {
    name: "silverside",
    cruise: 26,
    maxSpeed: 48,
    minSpeed: 13,
    weight: 3,
    schoolSize: [7, 12],
    spacing: [2, 1.1],
    align: 2.4,
    cohesion: 1.1,
    jitter: 24,
    mill: 0,
    verticalDrag: 1.6,
  },
  {
    name: "mackerel",
    cruise: 22,
    maxSpeed: 42,
    minSpeed: 11,
    weight: 2,
    schoolSize: [4, 7],
    spacing: [2.6, 1.3],
    align: 2,
    cohesion: 0.9,
    jitter: 18,
    mill: 0,
    verticalDrag: 2,
  },
  {
    name: "goby",
    cruise: 18,
    maxSpeed: 38,
    minSpeed: 8,
    weight: 1,
    schoolSize: [5, 9],
    spacing: [1.4, 1.1],
    align: 0.35,
    cohesion: 1.4,
    jitter: 70,
    mill: 0,
    verticalDrag: 0.3,
  },
];

const TOTAL_WEIGHT = SPECIES.reduce((sum, s) => sum + s.weight, 0);

export function pickSpecies() {
  let r = Math.random() * TOTAL_WEIGHT;
  for (let i = 0; i < SPECIES.length; i++) {
    r -= SPECIES[i].weight;
    if (r <= 0) return i;
  }
  return 0;
}

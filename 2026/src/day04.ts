import { Array, flow, Number as Num, Option, pipe, Record, String } from "effect";
import { solve } from "./utils/solve.ts";

type Reading = readonly [position: number, color: string];

const parse = flow(String.trim, String.split("\n"));

const isLegible = ([, color]: Reading) => color !== "?";

const scan = (barcode: string): ReadonlyArray<Reading> =>
  pipe(
    String.split(barcode, ""),
    Array.map((color, position) => [position, color] as const),
    Array.filter(isLegible),
  );

const hasSingleColor = (slot: ReadonlyArray<Reading>) =>
  Array.dedupe(Array.map(slot, ([, color]) => color)).length === 1;

const slotsOf = (readings: ReadonlyArray<Reading>, patternLength: number) =>
  Array.groupBy(readings, ([position]) => `${position % patternLength}`);

const repeatsEvery = (readings: ReadonlyArray<Reading>) => (patternLength: number) =>
  Record.every(slotsOf(readings, patternLength), hasSingleColor);

const fewestInstructions = (barcode: string) =>
  pipe(
    Array.range(1, barcode.length),
    Array.findFirst(repeatsEvery(scan(barcode))),
    Option.getOrElse(() => barcode.length),
  );

const part1 = flow(Array.map(fewestInstructions), Num.sumAll);
const part2 = flow(Array.join(""), fewestInstructions);

solve(4, parse, part1, part2);

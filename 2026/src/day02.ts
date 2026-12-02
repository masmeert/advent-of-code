import { Array, flow, Number as Num, Order, String } from "effect";
import { solve } from "./utils/solve.ts";

const COLORS = "roygbv";
const START = 0;

const parse = flow(
  String.trim,
  String.split(""),
  Array.map((color) => COLORS.indexOf(color)),
);

const distance = (from: number, to: number) =>
  ((to - from + COLORS.length - 1) % COLORS.length) + 1;

const part1 = (program: ReadonlyArray<number>) =>
  Num.sumAll(Array.zipWith(Array.prepend(program, START), program, distance));

const furthestFirst = Order.mapInput(Order.flip(Order.Number), (color: number) =>
  distance(START, color),
);

const part2 = flow(Array.sort(furthestFirst), part1);

solve(2, parse, part1, part2);

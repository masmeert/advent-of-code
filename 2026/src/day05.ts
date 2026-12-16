import { Array, flow, HashSet, Match, Number as Num, String } from "effect";
import { solve } from "./utils/solve.ts";

type Displays = HashSet.HashSet<number>;

const SCREEN_MAX = 9999;
const START: Displays = HashSet.make(0);

const parse = flow(String.trim, String.split(" "), Array.map(String.slice(1, -1)));

const operand = flow(String.slice(1), Number);

const replaceDigits = (display: number, label: string) => {
  const digits = String.split(label, "->");
  return Number(`${display}`.replaceAll(Array.headNonEmpty(digits), Array.lastNonEmpty(digits)));
};

const apply = (display: number) =>
  Match.type<string>().pipe(
    Match.when("oct", () => Number(display.toString(8))),
    Match.when("bksp", () => Math.floor(display / 10)),
    Match.when(String.startsWith("*"), (label) => display * operand(label)),
    Match.when(String.startsWith("/"), (label) => Math.floor(display / operand(label))),
    Match.when(String.includes("->"), (label) => replaceDigits(display, label)),
    Match.orElse((digits) => Number(`${display}${digits}`)),
  );

const press = (display: number, label: string) => {
  const next = apply(display)(label);
  return next > SCREEN_MAX ? display : next;
};

const pressAll = (displays: Displays, buttons: ReadonlyArray<string>): Displays =>
  HashSet.fromIterable(Array.cartesianWith(Array.fromIterable(displays), buttons, press));

const explore = (
  buttons: ReadonlyArray<string>,
  pressesLeft: number,
  seen: Displays,
  latest: Displays,
): Displays => {
  if (pressesLeft === 0 || HashSet.isEmpty(latest)) return seen;
  const discovered = HashSet.difference(pressAll(latest, buttons), seen);
  return explore(buttons, pressesLeft - 1, HashSet.union(seen, discovered), discovered);
};

const reachable =
  (presses = Infinity) =>
  (buttons: ReadonlyArray<string>) =>
    explore(buttons, presses, START, START);

const part1 = flow(reachable(3), Num.sumAll);
const part2 = flow(reachable(), Num.sumAll);

solve(5, parse, part1, part2);

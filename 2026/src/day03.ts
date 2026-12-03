import { Array, flow, Predicate, String } from "effect";
import { constTrue } from "effect/Function";
import { solve } from "./utils/solve.ts";

type Point = [row: number, column: number];

const SIDES_PER_SQUARE = 4;

const move = ([row, column]: Point, [rowStep, columnStep]: Point): Point => [
  row + rowStep,
  column + columnStep,
];

const offsetBetween = ([fromRow, fromColumn]: Point, [toRow, toColumn]: Point): Point => [
  toRow - fromRow,
  toColumn - fromColumn,
];

const quarterTurn = ([row, column]: Point): Point => [column, -row];

const isAxisAligned = ([row, column]: Point) => row === 0 || column === 0;

type Forest = {
  trees: Point[];
  hasTree: Predicate.Predicate<Point>;
};

const parse = flow(String.trim, String.split("\n"), (lines): Forest => ({
  trees: Array.flatMap(lines, (line, row) =>
    Array.flatMap(String.split(line, ""), (cell, column) => (cell === "#" ? [[row, column]] : [])),
  ),
  hasTree: ([row, column]) => lines[row]?.[column] === "#",
}));

const countSquares =
  (isAllowedSide: Predicate.Predicate<Point>) =>
  ({ trees, hasTree }: Forest) => {
    const isSquareSide = ([start, end]: [Point, Point]) => {
      const side = offsetBetween(start, end);
      const across = quarterTurn(side);
      return (
        start !== end &&
        isAllowedSide(side) &&
        hasTree(move(start, across)) &&
        hasTree(move(end, across))
      );
    };

    const squareSides = Array.countBy(Array.cartesian(trees, trees), isSquareSide);
    return squareSides / SIDES_PER_SQUARE;
  };

const part1 = countSquares(isAxisAligned);
const part2 = countSquares(constTrue);

solve(3, parse, part1, part2);

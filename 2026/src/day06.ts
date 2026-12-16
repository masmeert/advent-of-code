import { Array, flow, Graph, Option, Order, pipe, String } from "effect";
import { solve } from "./utils/solve.ts";

type Wire = { source: number; target: number };
type LightGrid = Graph.UndirectedGraph<number, void>;
type DistanceTo = (light: number) => number;
type Diagonal = (position: { x: number; y: number }) => number;

const KNOWN_LIGHTS = Array.make(
  { light: 1, x: 47, y: 30 },
  { light: 2, x: 29, y: 59 },
  { light: 3, x: 56, y: 35 },
);

const parseWires = (line: string): ReadonlyArray<Wire> => {
  const [source, ...targets] = Array.map(String.split(line, /[-,]/), Number);
  return Array.map(targets, (target) => ({ source, target }));
};

const connect = (wires: ReadonlyArray<Wire>): LightGrid => {
  const lights = Array.dedupe(Array.flatMap(wires, ({ source, target }) => [source, target]));
  return Graph.fromSnapshot({
    type: "undirected",
    nodes: Array.map(Array.sort(lights, Order.Number), (light) => ({ index: light, data: light })),
    edges: Array.map(wires, (wire, index) => ({ ...wire, index, data: undefined })),
  });
};

const parse = flow(String.trim, String.split("\n"), Array.flatMap(parseWires), connect);

const findCorners = (grid: LightGrid) =>
  Graph.findNodes(grid, (light) => Graph.degree(grid, light) === 2);

const findMiddle = (grid: LightGrid) => {
  const spreadFromCorners = Graph.bfs(grid, { start: findCorners(grid) });
  return pipe(Graph.indices(spreadFromCorners), Array.fromIterable, Array.last, Option.getOrThrow);
};

const distancesFrom = (grid: LightGrid, start: number): DistanceTo => {
  const distances = Graph.unweightedDistances(grid, start);
  return (light) => Option.getOrThrow(Option.fromUndefinedOr(distances.get(light)));
};

const calibrate = (diagonal: Diagonal) => (distanceTo: DistanceTo) => {
  const gaps = Array.map(KNOWN_LIGHTS, (known) => diagonal(known) - distanceTo(known.light));
  const [gap, ...otherGaps] = Array.dedupe(gaps);
  return otherGaps.length === 0
    ? Option.some((light: number) => distanceTo(light) + gap)
    : Option.none();
};

const locate = (light: number) => (grid: LightGrid) => {
  const corners = Array.map(findCorners(grid), (corner) => distancesFrom(grid, corner));
  const measure = (diagonal: Diagonal) =>
    Option.getOrThrow(Array.findFirst(corners, calibrate(diagonal)))(light);

  const sum = measure(({ x, y }) => x + y);
  const difference = measure(({ x, y }) => x - y);
  return `${(sum + difference) / 2},${(sum - difference) / 2}`;
};

const part1 = findMiddle;
const part2 = locate(2026);

solve(6, parse, part1, part2);

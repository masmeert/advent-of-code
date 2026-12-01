import { Array, flow, Number as Num, Order, Record, String } from "effect";
import { solve } from "./utils/solve.ts";

const parse = flow(String.trim, String.split("\n"), Array.map(Number));

const bySize = Order.mapInput(Order.Number, (group: ReadonlyArray<unknown>) => group.length);

const productOfFirst3 = (order: Order.Order<ReadonlyArray<number>>) =>
  flow(
    Array.groupBy((id: number) => `${id}`),
    Record.values,
    Array.sort(order),
    Array.take(3),
    Array.map(Array.headNonEmpty),
    Num.multiplyAll,
  );

const part1 = productOfFirst3(Order.flip(bySize));
const part2 = productOfFirst3(bySize);

solve(1, parse, part1, part2);

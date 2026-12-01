import { NodeRuntime } from "@effect/platform-node";
import { Console, Effect } from "effect";
import { AocInput } from "./api.ts";

export const solve = <A>(
  day: number,
  parse: (input: string) => A,
  ...parts: ReadonlyArray<(input: A) => unknown>
) =>
  Effect.gen(function* () {
    const input = parse(yield* AocInput.use((aoc) => aoc.get(day)));
    yield* Effect.forEach(parts, (part, i) => Console.log(`Part ${i + 1}:`, part(input)), {
      discard: true,
    });
  }).pipe(Effect.provide(AocInput.layer), NodeRuntime.runMain);

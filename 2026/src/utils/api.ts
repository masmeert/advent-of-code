import { NodeServices } from "@effect/platform-node";
import { Config, ConfigProvider, Context, Effect, Layer, Redacted } from "effect";
import { FetchHttpClient, HttpClient, HttpClientError, HttpClientRequest } from "effect/http";
import { KeyValueStore } from "effect/persistence";

const YEAR = 2026;

const DotEnvLayer = ConfigProvider.layerAdd(
  ConfigProvider.fromDotEnv().pipe(Effect.orElseSucceed(() => ConfigProvider.fromUnknown({}))),
);

const InputCache = KeyValueStore.layerFileSystem(`${import.meta.dirname}/../../inputs`);

export class AocInput extends Context.Service<
  AocInput,
  {
    get(
      day: number,
    ): Effect.Effect<string, KeyValueStore.KeyValueStoreError | HttpClientError.HttpClientError>;
  }
>()("aoc/AocInput") {
  static readonly layer = Layer.effect(
    AocInput,
    Effect.gen(function* () {
      const store = yield* KeyValueStore.KeyValueStore;
      const session = yield* Config.Redacted("AOC_SESSION");
      const client = (yield* HttpClient.HttpClient).pipe(
        HttpClient.filterStatusOk,
        HttpClient.mapRequest(
          HttpClientRequest.setHeaders({
            Cookie: `session=${Redacted.value(session)}`,
            "User-Agent": "github.com/masmeert/advent-of-code",
          }),
        ),
      );

      const download = (day: number) =>
        client
          .get(`https://adventofcode.com/${YEAR}/day/${day}/input`)
          .pipe(Effect.flatMap((response) => response.text));

      const get = Effect.fn("AocInput.get")(function* (day: number) {
        const key = `day${`${day}`.padStart(2, "0")}.txt`;

        const cached = yield* store.get(key);
        if (cached !== undefined) return cached;

        const input = yield* download(day);
        yield* store.set(key, input);
        return input;
      });

      return AocInput.of({ get });
    }),
  ).pipe(
    Layer.provide([InputCache, FetchHttpClient.layer, DotEnvLayer]),
    Layer.provide(NodeServices.layer),
  );
}

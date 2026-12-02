import { describe, expect, it } from "vitest";
import { filterSandboxEnv } from "../src/core/sandbox/env.ts";

describe("filterSandboxEnv", () => {
	it("strips loader-injection vars, secret-like names case-insensitively, and undefined values", () => {
		const filtered = filterSandboxEnv({
			PATH: "/bin",
			HOME: "/h",
			OPENAI_API_KEY: "k",
			LD_PRELOAD: "x",
			DYLD_INSERT_LIBRARIES: "y",
			MY_TOKEN: "t",
			GH_TOKEN: "g",
			AWS_ACCESS_KEY_ID: "a",
			DB_PASSWORD: "p",
			UNDEF: undefined,
			TOKENIZER: "ok",
			my_api_key: "lower",
		});

		expect(filtered).toEqual({
			PATH: "/bin",
			HOME: "/h",
			TOKENIZER: "ok",
		});
	});

	it("keeps explicitly allowlisted secret names", () => {
		const filtered = filterSandboxEnv({ OPENAI_API_KEY: "k", PATH: "/bin" }, { allowlist: ["OPENAI_API_KEY"] });

		expect(filtered).toEqual({
			OPENAI_API_KEY: "k",
			PATH: "/bin",
		});
	});

	it("does not allow allowlist to override loader-injection variables", () => {
		expect(filterSandboxEnv({ LD_PRELOAD: "x" }, { allowlist: ["LD_PRELOAD"] })).toEqual({});
		expect(filterSandboxEnv({ DYLD_INSERT_LIBRARIES: "y" }, { allowlist: ["DYLD_INSERT_LIBRARIES"] })).toEqual({});
	});

	it("strips keys listed in extraBlocklist", () => {
		const filtered = filterSandboxEnv({ FOO: "1", PATH: "/bin" }, { extraBlocklist: ["FOO"] });

		expect(filtered).toEqual({ PATH: "/bin" });
	});

	it("preserves empty string values", () => {
		expect(filterSandboxEnv({ EMPTY: "" })).toEqual({ EMPTY: "" });
	});

	it("does not mutate the input environment object", () => {
		const input: NodeJS.ProcessEnv = {
			PATH: "/bin",
			OPENAI_API_KEY: "k",
			LD_PRELOAD: "x",
			UNDEF: undefined,
		};
		const snapshot = { ...input };

		filterSandboxEnv(input);

		expect(input).toEqual(snapshot);
	});
});

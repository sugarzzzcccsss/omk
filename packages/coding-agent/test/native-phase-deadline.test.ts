import { describe, expect, it } from "vitest";
import { parseNativePhaseDeadline } from "../src/core/verified-run/native-phase-deadline.ts";
import { VerifiedRunError } from "../src/core/verified-run/storage.ts";

const VALID_BOOT_ID = "0f1e2d3c-4b5a-6978-8a9b-0c1d2e3f4a5b";

function expectIntegrityError(input: unknown): void {
	let caught: unknown;
	try {
		parseNativePhaseDeadline(input);
	} catch (error) {
		caught = error;
	}
	expect(caught).toBeInstanceOf(VerifiedRunError);
	expect((caught as VerifiedRunError).code).toBe("integrity");
}

describe("parseNativePhaseDeadline", () => {
	it("parses a valid phase deadline and freezes the result", () => {
		const parsed = parseNativePhaseDeadline({ bootId: VALID_BOOT_ID, deadlineMs: 1 });
		expect(parsed).toEqual({ bootId: VALID_BOOT_ID, deadlineMs: 1 });
		expect(Object.isFrozen(parsed)).toBe(true);
	});

	it("accepts keys in any order", () => {
		const parsed = parseNativePhaseDeadline({ deadlineMs: 1700000000000, bootId: VALID_BOOT_ID });
		expect(parsed).toEqual({ bootId: VALID_BOOT_ID, deadlineMs: 1700000000000 });
		expect(Object.isFrozen(parsed)).toBe(true);
	});

	it("rejects malformed bootId, invalid deadlineMs, wrong keys, and non-object inputs", () => {
		const invalidCases: unknown[] = [
			{ bootId: VALID_BOOT_ID.toUpperCase(), deadlineMs: 1 },
			{ bootId: "not-a-uuid", deadlineMs: 1 },
			{ bootId: VALID_BOOT_ID, deadlineMs: 1, x: 1 },
			{ bootId: VALID_BOOT_ID },
			{ deadlineMs: 1 },
			{ bootId: VALID_BOOT_ID, deadlineMs: 0 },
			{ bootId: VALID_BOOT_ID, deadlineMs: -5 },
			{ bootId: VALID_BOOT_ID, deadlineMs: 1.5 },
			{ bootId: VALID_BOOT_ID, deadlineMs: 2 ** 53 },
			{ bootId: VALID_BOOT_ID, deadlineMs: "1" },
			null,
			[],
			"string",
		];

		for (const input of invalidCases) {
			expectIntegrityError(input);
		}
	});
});

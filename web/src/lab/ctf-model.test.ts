import { describe, expect, it } from "vitest";
import { KnapsackError } from "../core/errors";
import {
  getSeededChallenges,
  parseCtfCiphertext,
  parseCtfPublicKey,
  selectCtfMethod,
  verifyCandidateByReencryption,
} from "./ctf-model";

describe("CTF Sandbox model", () => {
  it("parses valid inputs and rejects oversized or malformed inputs", () => {
    expect(parseCtfPublicKey("34, 51, 58, 55, 22")).toEqual([34n, 51n, 58n, 55n, 22n]);
    expect(parseCtfCiphertext("147")).toBe(147n);

    expect(() => parseCtfPublicKey("34, abc, 58")).toThrow(KnapsackError);
    expect(() => parseCtfPublicKey("1".repeat(513))).toThrow(KnapsackError);
    expect(() => parseCtfPublicKey(new Array(129).fill("1").join(", "))).toThrow(KnapsackError);
    expect(() => parseCtfCiphertext("-10")).toThrow(KnapsackError);
    expect(() => parseCtfCiphertext("9".repeat(513))).toThrow(KnapsackError);
  });

  it("selects method based on n", () => {
    expect(selectCtfMethod(22)).toBe("bruteForce");
    expect(selectCtfMethod(23)).toBe("mitm");
    expect(selectCtfMethod(36)).toBe("mitm");
    expect(selectCtfMethod(37)).toBe("latticeRequired");
  });

  it("generates deterministic challenges and verifies candidates by re-encryption", () => {
    const ch1 = getSeededChallenges();
    const ch2 = getSeededChallenges();
    expect(ch1.length).toBe(3);
    expect(ch1[0]?.publicKey).toEqual(ch2[0]?.publicKey);
    expect(ch1[0]?.ciphertext).toBe(ch2[0]?.ciphertext);

    const demoPub = [34n, 51n, 58n, 55n, 22n];
    expect(verifyCandidateByReencryption("10110", demoPub, 147n)).toBe(true);
    expect(verifyCandidateByReencryption("01010", demoPub, 147n)).toBe(false);
  });
});

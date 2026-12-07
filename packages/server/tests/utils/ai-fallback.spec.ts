import { beforeEach, describe, expect, it, vi } from "vitest";

const { generateText } = vi.hoisted(() => ({ generateText: vi.fn() }));

vi.mock("ai", () => ({ generateText }));
vi.mock("@openrouter/ai-sdk-provider", () => ({
  openrouter: (model: string, settings?: unknown) => ({ model, settings }),
}));

const { runPrompt } = await import("../../src/utils/ai.js");

describe("runPrompt fallbacks", () => {
  beforeEach(() => {
    generateText.mockReset();
  });

  it("retries with the fallback model when the primary model fails", async () => {
    generateText
      .mockRejectedValueOnce(new Error("rate limited"))
      .mockResolvedValueOnce({ text: "fallback answer" });

    await expect(runPrompt("system", "prompt", "primary/model", "fallback/model")).resolves.toBe(
      "fallback answer"
    );
    expect(generateText.mock.calls[1][0].model.model).toBe("fallback/model");
  });

  it("retries without reasoning settings when the model rejects them", async () => {
    generateText
      .mockRejectedValueOnce(new Error("reasoning is not supported"))
      .mockResolvedValueOnce({ text: "plain answer" });

    await expect(runPrompt("system", "prompt", "primary/model")).resolves.toBe("plain answer");
    expect(generateText.mock.calls[1][0].model).toEqual({
      model: "primary/model",
      settings: undefined,
    });
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { renderGatePage } from "../../src/backend/gate-page";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

function runGate() {
  const page = new DOMParser().parseFromString(
    renderGatePage({ nonce: "n", host: "app.test" }),
    "text/html",
  );
  document.body.innerHTML = page.body.innerHTML;
  // Not signed in yet: the page shows the password form.
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: unknown) =>
      String(url).includes("gate/token")
        ? new Response("{}", { status: 401 })
        : new Response("{}", { status: 404 }),
    ),
  );
  vi.spyOn(window, "setInterval").mockReturnValue(0 as never);
  for (const script of Array.from(page.querySelectorAll("script"))) {
    new Function(script.textContent ?? "")();
  }
}

describe("gate page", () => {
  it("keeps phone keyboards from capitalizing the username", async () => {
    runGate();
    await vi.waitFor(() => {
      expect(document.getElementById("gate-user")).not.toBeNull();
    });
    expect(
      document.getElementById("gate-user")?.getAttribute("autocapitalize"),
    ).toBe("none");
  });
});

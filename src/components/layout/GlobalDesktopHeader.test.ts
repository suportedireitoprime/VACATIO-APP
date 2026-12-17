import { describe, expect, it } from "vitest";
import { rotaSemCabecalhoGlobal } from "./GlobalDesktopHeader";

describe("audioaulas sem cabecalho global, igual pilulas", () => {
  it("lista e area aberta ficam sem barra global nem breadcrumb", () => {
    expect(rotaSemCabecalhoGlobal("/audioaulas")).toBe(true);
    expect(rotaSemCabecalhoGlobal("/audioaulas/Direito%20Constitucional")).toBe(true);
    expect(rotaSemCabecalhoGlobal("/pilulas")).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import TipoCostoIndirecto from "@/features/costos/tipo-costo-indirecto/TipoCostoIndirecto.jsx";
import { cardImage, components } from "../dashboard/Navigator2.jsx";

describe("Navigator2 module registry", () => {
  it("registers the backend menu id for indirect cost types", () => {
    expect(components["tipo-costo-indirecto"]).toBe(TipoCostoIndirecto);
  });

  it("builds card image routes under the configured /inventario base", () => {
    expect(cardImage("persona.webp", "/inventario/")).toBe(
      "/inventario/images/cards/persona.webp",
    );
    expect(cardImage("inventario.webp", "/inventario")).toBe(
      "/inventario/images/cards/inventario.webp",
    );
  });
});

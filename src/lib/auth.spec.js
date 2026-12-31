import { beforeEach, describe, expect, it } from "vitest";
import { getOnboardingStep, persistSession, resolveSessionHome } from "./auth";

const fakeJwt = (claims) => {
  const encode = (value) => btoa(JSON.stringify(value)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${encode({ alg: "HS256" })}.${encode(claims)}.firma`;
};

const inOneHour = () => Math.floor(Date.now() / 1000) + 3600;

describe("sesión del onboarding", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("guarda la sesión de estado 2 sin empresa, rol ni nombre", () => {
    const token = fakeJwt({ estado: 2, onboardingStep: "PERSONA", exp: inOneHour() });

    persistSession(token, { rolesByCompany: [], onboardingStep: "PERSONA" });

    expect(localStorage.getItem("token")).toBe(token);
    expect(localStorage.getItem("onboardingStep")).toBe("PERSONA");
    expect(localStorage.getItem("empresaId")).toBeNull();
    expect(localStorage.getItem("rolId")).toBeNull();
    expect(localStorage.getItem("nombrePersona")).toBeNull();
    expect(resolveSessionHome()).toBe("/onboarding/persona");
  });

  it("reemplaza el token al pasar a Empresa y mantiene ese paso al recargar", () => {
    persistSession(fakeJwt({ estado: 2, onboardingStep: "PERSONA", exp: inOneHour() }));
    const tokenEmpresa = fakeJwt({ estado: 3, onboardingStep: "EMPRESA", exp: inOneHour() });

    persistSession(tokenEmpresa, { rolesByCompany: [], onboardingStep: "EMPRESA" });

    expect(localStorage.getItem("token")).toBe(tokenEmpresa);
    expect(getOnboardingStep()).toBe("EMPRESA");
    expect(resolveSessionHome()).toBe("/onboarding/empresa");
  });

  it("al terminar guarda la empresa y el rol y manda al dashboard", () => {
    persistSession(fakeJwt({ estado: 3, onboardingStep: "EMPRESA", exp: inOneHour() }));
    const tokenFinal = fakeJwt({ estado: 4, empresaId: 7, rolId: 2, exp: inOneHour() });

    persistSession(tokenFinal, {
      empresaId: 7,
      rolId: 2,
      rolesByCompany: [{ empresaId: 7, empresaNombre: "Finca La Esperanza", rolId: 2 }],
      nombrePersona: "Laura Nossa",
    });

    expect(getOnboardingStep()).toBeNull();
    expect(localStorage.getItem("onboardingStep")).toBeNull();
    expect(localStorage.getItem("empresaId")).toBe("7");
    expect(localStorage.getItem("empresaNombre")).toBe("Finca La Esperanza");
    expect(localStorage.getItem("nombrePersona")).toBe("Laura Nossa");
    expect(resolveSessionHome()).toBe("/dashboard");
  });

  it("toma el paso desde el estado cuando el token no trae onboardingStep", () => {
    expect(getOnboardingStep(fakeJwt({ estado: 2 }))).toBe("PERSONA");
    expect(getOnboardingStep(fakeJwt({ estado: 3 }))).toBe("EMPRESA");
    expect(getOnboardingStep(fakeJwt({ estado: 4 }))).toBeNull();
    expect(getOnboardingStep("token-invalido")).toBeNull();
  });
});

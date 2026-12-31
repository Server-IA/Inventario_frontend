import { describe, expect, it } from "vitest";
import { AUTH_CODES, formatWait, resolveAuthOutcome } from "./authResponses";

describe("resolveAuthOutcome", () => {
  it("usa el código del formato nuevo aunque la respuesta sea 200", () => {
    const outcome = resolveAuthOutcome({
      response: { status: 200, data: { success: false, code: "ACCOUNT_EXISTS", message: "Ya existe." } },
    });

    expect(outcome).toMatchObject({ code: AUTH_CODES.ACCOUNT_EXISTS, success: false, message: "Ya existe." });
  });

  it("trata el 400 con detail del formato anterior como cuenta existente", () => {
    const outcome = resolveAuthOutcome({
      error: { response: { status: 400, data: { detail: "The email address is already in use." } } },
    });

    expect(outcome.code).toBe(AUTH_CODES.ACCOUNT_EXISTS);
    expect(outcome.message).toBe("The email address is already in use.");
  });

  it("trata el 409 de cuenta sin verificar del formato anterior como reenvío", () => {
    const outcome = resolveAuthOutcome({
      error: {
        response: { status: 409, data: { detail: "El correo ya está registrado, pero no verificado. Se reenvió el enlace." } },
      },
    });

    expect(outcome.code).toBe(AUTH_CODES.VERIFICATION_RESSENT);
  });

  it("toma la espera del 429 desde el cuerpo o desde Retry-After", () => {
    const fromBody = resolveAuthOutcome({
      error: { response: { status: 429, data: { code: "RATE_LIMIT_EXCEEDED", retryAfterSeconds: 42 } } },
    });
    const fromHeader = resolveAuthOutcome({
      error: { response: { status: 429, data: { detail: "Demasiadas." }, headers: { "retry-after": "15" } } },
    });

    expect(fromBody).toMatchObject({ code: AUTH_CODES.RATE_LIMIT_EXCEEDED, retryAfterSeconds: 42 });
    expect(fromHeader).toMatchObject({ code: AUTH_CODES.RATE_LIMIT_EXCEEDED, retryAfterSeconds: 15 });
  });

  it("reconoce el error de red cuando no hay respuesta", () => {
    expect(resolveAuthOutcome({ error: new Error("Network Error") }).code).toBe(AUTH_CODES.NETWORK_ERROR);
  });

  it("toma como registro creado un 200 sin código", () => {
    expect(resolveAuthOutcome({ response: { status: 200, data: {} } })).toMatchObject({
      code: AUTH_CODES.REGISTRATION_CREATED,
      success: true,
    });
  });
});

describe("formatWait", () => {
  const t = (key, values) => `${key}:${JSON.stringify(values)}`;

  it("usa solo segundos por debajo de un minuto", () => {
    expect(formatWait(t, 45)).toBe('auth.time.seconds:{"seconds":45}');
  });

  it("usa minutos y segundos en esperas largas", () => {
    expect(formatWait(t, 593)).toBe('auth.time.minutesSeconds:{"minutes":9,"seconds":53}');
  });

  it("omite los segundos cuando el minuto es exacto", () => {
    expect(formatWait(t, 120)).toBe('auth.time.minutes:{"minutes":2}');
  });
});

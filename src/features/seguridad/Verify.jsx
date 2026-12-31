/*=============================================================================
 Nombre del archivo : Verify.jsx
 Descripcion        : Verificación del correo desde el enlace y reenvío del
                      enlace cuando no sirve.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-30 | 0.4.0   | Laura Nossa          | Reenvío con espera y manejo |
 |            |         |                      | de 429; textos en es y en.  |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * @module Verify
 * @description Verifica la cuenta con el token del enlace. Si el enlace es
 * inválido, venció o ya se usó, permite pedir otro correo.
 */
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Box, Paper, Stack, Typography, CircularProgress, Alert, Button, Chip, TextField,
} from "@mui/material";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { resendVerification, verifyEmail } from "@/components/api/verifyClient.js";
import {
  AUTH_CODES,
  DEFAULT_RESEND_COOLDOWN_SECONDS,
  VERIFICATION_EMAIL_STORAGE_KEY,
  formatWait,
  resolveAuthOutcome,
  useCooldown,
} from "./authResponses";

const REDIRECT_SECONDS = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RESEND_VIEW = {
  [AUTH_CODES.VERIFICATION_RESSENT]: { severity: "success", key: "resent" },
  [AUTH_CODES.ACCOUNT_VERIFIED_INCOMPLETE]: { severity: "info", key: "verifiedIncomplete" },
  [AUTH_CODES.ACCOUNT_EXISTS]: { severity: "info", key: "accountExists" },
  [AUTH_CODES.ACCOUNT_NOT_FOUND]: { severity: "warning", key: "accountNotFound" },
  [AUTH_CODES.RATE_LIMIT_EXCEEDED]: { severity: "warning", key: "rateLimited" },
  [AUTH_CODES.NETWORK_ERROR]: { severity: "error", key: "networkError" },
};

/**
 * Lee el correo que se usó al registrarse, si quedó guardado en esta pestaña.
 * @returns {string}
 */
const readRememberedEmail = () => {
  try {
    return sessionStorage.getItem(VERIFICATION_EMAIL_STORAGE_KEY) || "";
  } catch {
    return "";
  }
};

/**
 * Pantalla de verificación de cuenta.
 * @returns {JSX.Element}
 */
export default function Verify() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = useMemo(() => (params.get("token") || "").trim(), [params]);

  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(null);
  const [failureMessage, setFailureMessage] = useState("");
  const [secondsToRedirect, setSecondsToRedirect] = useState(REDIRECT_SECONDS);
  const [email, setEmail] = useState(() => (params.get("email") || readRememberedEmail()).trim());
  const [emailError, setEmailError] = useState("");
  const [resending, setResending] = useState(false);
  const [resendOutcome, setResendOutcome] = useState(null);
  const cooldown = useCooldown();

  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    if (!token) {
      setVerified(false);
      setFailureMessage(t("auth.verify.missingToken"));
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const response = await verifyEmail(token);
        const outcome = resolveAuthOutcome({ response });
        setVerified(outcome.success && outcome.code !== AUTH_CODES.VERIFICATION_INVALID_OR_EXPIRED);
        if (!outcome.success) setFailureMessage(t("auth.verify.invalidLink"));
      } catch (error) {
        const outcome = resolveAuthOutcome({ error });
        setVerified(false);
        setFailureMessage(
          outcome.code === AUTH_CODES.NETWORK_ERROR ? t("auth.verify.networkError") : t("auth.verify.invalidLink")
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [t, token]);

  useEffect(() => {
    if (verified !== true) return undefined;
    if (secondsToRedirect <= 0) {
      navigate("/login", { replace: true });
      return undefined;
    }

    const timerId = setTimeout(() => setSecondsToRedirect((value) => value - 1), 1000);
    return () => clearTimeout(timerId);
  }, [verified, secondsToRedirect, navigate]);

  const handleResend = async (event) => {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setEmailError(t("auth.messages.invalidEmail"));
      return;
    }
    setEmailError("");
    setResending(true);
    try {
      const response = await resendVerification(value);
      const outcome = resolveAuthOutcome({ response });
      setResendOutcome(outcome);
      if (outcome.code === AUTH_CODES.VERIFICATION_RESSENT) cooldown.start(DEFAULT_RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      const outcome = resolveAuthOutcome({ error });
      setResendOutcome(outcome);
      if (outcome.code === AUTH_CODES.RATE_LIMIT_EXCEEDED) {
        cooldown.start(outcome.retryAfterSeconds ?? DEFAULT_RESEND_COOLDOWN_SECONDS);
      }
    } finally {
      setResending(false);
    }
  };

  const resendView = resendOutcome ? RESEND_VIEW[resendOutcome.code] : null;
  const resendText = resendView
    ? t(`auth.verify.outcomes.${resendView.key}`, {
        email: email.trim(),
        time: formatWait(t, cooldown.secondsLeft),
      })
    : resendOutcome?.message || (resendOutcome ? t("auth.verify.outcomes.unknown") : "");
  const showLoginAction = [AUTH_CODES.ACCOUNT_VERIFIED_INCOMPLETE, AUTH_CODES.ACCOUNT_EXISTS].includes(
    resendOutcome?.code
  );

  return (
    <Box sx={{ minHeight: "70vh", display: "grid", placeItems: "center", p: 2 }}>
      <Paper elevation={3} sx={{ p: 4, maxWidth: 560, width: "100%" }}>
        <Stack spacing={2} alignItems="center" textAlign="center">
          <Typography variant="h5" component="h1" fontWeight={700}>
            {t("auth.verify.title")}
          </Typography>

          {loading && (
            <>
              <CircularProgress size={28} />
              <Typography variant="body2" color="text.secondary">
                {t("auth.verify.loading")}
              </Typography>
            </>
          )}

          {!loading && verified === true && (
            <>
              <Alert severity="success" sx={{ width: "100%" }}>
                {t("auth.verify.success")}
              </Alert>
              <Chip label={t("auth.verify.redirecting", { seconds: secondsToRedirect })} />
              <Stack direction="row" spacing={1}>
                <Button variant="contained" onClick={() => navigate("/login", { replace: true })}>
                  {t("auth.verify.goToLogin")}
                </Button>
                <Button variant="text" onClick={() => navigate("/", { replace: true })}>
                  {t("auth.verify.home")}
                </Button>
              </Stack>
            </>
          )}

          {!loading && verified === false && (
            <>
              <Alert severity="error" sx={{ width: "100%" }}>
                {failureMessage}
              </Alert>
              <Typography variant="body2" color="text.secondary">
                {t("auth.verify.resendHelp")}
              </Typography>

              <Stack component="form" onSubmit={handleResend} spacing={1.5} sx={{ width: "100%" }} noValidate>
                <TextField
                  label={t("auth.fields.email")}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  error={Boolean(emailError)}
                  helperText={emailError}
                  fullWidth
                  size="small"
                />
                <Button type="submit" variant="contained" disabled={resending || cooldown.secondsLeft > 0}>
                  {cooldown.secondsLeft > 0
                    ? t("auth.verify.resendIn", { time: formatWait(t, cooldown.secondsLeft) })
                    : t("auth.verify.resend")}
                </Button>
              </Stack>

              {resendOutcome && (
                <Alert severity={resendView?.severity ?? "error"} sx={{ width: "100%" }} data-testid="resend-outcome">
                  {resendText}
                </Alert>
              )}

              <Stack direction="row" spacing={1}>
                <Button
                  variant={showLoginAction ? "contained" : "outlined"}
                  onClick={() => navigate("/login", { replace: true })}
                >
                  {t("auth.verify.goToLogin")}
                </Button>
                <Button variant="text" onClick={() => navigate("/", { replace: true })}>
                  {t("auth.verify.home")}
                </Button>
              </Stack>
            </>
          )}
        </Stack>
      </Paper>
    </Box>
  );
}

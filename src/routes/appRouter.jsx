/*=============================================================================
 Nombre del archivo : appRouter.jsx
 Descripcion        : Router principal para páginas públicas, onboarding y app.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Crea el router central de   |
 |            |         |                      | la Fase 04.                 |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React from "react";
import {
  Navigate,
  createBrowserRouter,
} from "react-router-dom";

import Inicio from "@/features/seguridad/Inicio.jsx";
import Login from "@/features/seguridad/Login.jsx";
import Register from "@/features/seguridad/Register.jsx";
import ForgotPassword from "@/features/seguridad/ForgotPassword.jsx";
import ResetPassword from "@/features/seguridad/ResetPassword.jsx";
import Verify from "@/features/seguridad/Verify.jsx";
import FormRegistroPersona from "@/features/seguridad/FormRegistroPersona.jsx";
import FormRegistroEmpresa from "@/features/seguridad/FormRegistroEmpresa.jsx";
import ChangePasswordInitial from "@/features/seguridad/ChangePasswordInitial.jsx";
import AppLayout from "@/layouts/AppLayout.jsx";
import OnboardingLayout from "@/layouts/OnboardingLayout.jsx";
import PublicLayout from "@/layouts/PublicLayout.jsx";
import { hasValidToken } from "@/lib/auth.js";

function ProtectedRoute({ children }) {
  if (!hasValidToken()) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function RootEntry() {
  if (hasValidToken()) {
    return <AppLayout />;
  }

  return (
    <PublicLayout>
      <Inicio />
    </PublicLayout>
  );
}

function LoginPage() {
  return (
    <PublicLayout>
      <Login />
    </PublicLayout>
  );
}

function RegisterPage() {
  return (
    <PublicLayout>
      <Register />
    </PublicLayout>
  );
}

function ForgotPasswordPage() {
  return (
    <PublicLayout>
      <ForgotPassword />
    </PublicLayout>
  );
}

function ResetPasswordPage() {
  return (
    <PublicLayout>
      <ResetPassword />
    </PublicLayout>
  );
}

function VerifyPage() {
  return (
    <PublicLayout>
      <Verify />
    </PublicLayout>
  );
}

function OnboardingPersonaPage() {
  return (
    <ProtectedRoute>
      <OnboardingLayout>
        <FormRegistroPersona />
      </OnboardingLayout>
    </ProtectedRoute>
  );
}

function OnboardingEmpresaPage() {
  return (
    <ProtectedRoute>
      <OnboardingLayout>
        <FormRegistroEmpresa />
      </OnboardingLayout>
    </ProtectedRoute>
  );
}

function ChangePasswordInitialPage() {
  return (
    <ProtectedRoute>
      <OnboardingLayout>
        <ChangePasswordInitial />
      </OnboardingLayout>
    </ProtectedRoute>
  );
}

function ProtectedDashboardPage() {
  return (
    <ProtectedRoute>
      <AppLayout />
    </ProtectedRoute>
  );
}

const basename =
  (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) ||
  "/inventario/";

export const appRouter = createBrowserRouter(
  [
    { path: "/", element: <RootEntry /> },
    { path: "/login", element: <LoginPage /> },
    { path: "/registro", element: <RegisterPage /> },
    { path: "/recuperar-clave", element: <ForgotPasswordPage /> },
    { path: "/restablecer-clave", element: <ResetPasswordPage /> },
    { path: "/auth/verify", element: <VerifyPage /> },
    { path: "/onboarding/persona", element: <OnboardingPersonaPage /> },
    { path: "/onboarding/empresa", element: <OnboardingEmpresaPage /> },
    {
      path: "/auth/change-password-initial",
      element: <ChangePasswordInitialPage />,
    },
    { path: "*", element: <ProtectedDashboardPage /> },
  ],
  { basename },
);

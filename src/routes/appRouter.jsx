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
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Migra el dashboard a rutas  |
 |            |         |                      | hijas protegidas.           |
 | 2026-12-29 | 0.4.0   | Laura Nossa          | Cada paso del onboarding    |
 |            |         |                      | solo abre con su estado; el |
 |            |         |                      | dashboard espera a que      |
 |            |         |                      | termine.                    |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React, { Suspense, lazy } from "react";
import PropTypes from "prop-types";
import {
  Navigate,
  createBrowserRouter,
} from "react-router-dom";

import AppLayout from "@/layouts/AppLayout.jsx";
import {
  ONBOARDING_STEP_PATHS,
  getOnboardingStep,
  hasValidToken,
  resolveSessionHome,
} from "@/lib/auth.js";
import moduleRegistry from "@/routes/moduleRegistry.js";
import {
  buildDashboardModulePaths,
} from "@/routes/dashboardRouting.js";

const Inicio = lazy(() => import("@/features/seguridad/Inicio.jsx"));
const Login = lazy(() => import("@/features/seguridad/Login.jsx"));
const Register = lazy(() => import("@/features/seguridad/Register.jsx"));
const ForgotPassword = lazy(() => import("@/features/seguridad/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("@/features/seguridad/ResetPassword.jsx"));
const Verify = lazy(() => import("@/features/seguridad/Verify.jsx"));
const FormRegistroPersona = lazy(() =>
  import("@/features/seguridad/FormRegistroPersona.jsx"),
);
const FormRegistroEmpresa = lazy(() =>
  import("@/features/seguridad/FormRegistroEmpresa.jsx"),
);
const ChangePasswordInitial = lazy(() =>
  import("@/features/seguridad/ChangePasswordInitial.jsx"),
);
const PublicLayout = lazy(() => import("@/layouts/PublicLayout.jsx"));
const OnboardingLayout = lazy(() => import("@/layouts/OnboardingLayout.jsx"));
const DashboardHomePage = lazy(() => import("@/routes/DashboardHomePage.jsx"));
const DashboardModulePage = lazy(() => import("@/routes/DashboardModulePage.jsx"));
const DashboardSectionPage = lazy(() => import("@/routes/DashboardSectionPage.jsx"));
const DashboardNotFoundPage = lazy(() => import("@/routes/DashboardNotFoundPage.jsx"));

function RouteSuspense({ children }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}

function ProtectedRoute({ children }) {
  if (!hasValidToken()) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

/**
 * Deja ver un paso del onboarding solo si es el que el usuario tiene pendiente.
 * @param {Object} props Propiedades del componente.
 * @param {"PERSONA"|"EMPRESA"} props.step Paso que muestra la ruta.
 * @param {React.ReactNode} props.children Contenido del paso.
 * @returns {JSX.Element}
 */
function OnboardingStepRoute({ step, children }) {
  if (!hasValidToken()) {
    return <Navigate to="/login" replace />;
  }
  if (getOnboardingStep() !== step) {
    return <Navigate to={resolveSessionHome()} replace />;
  }

  return children;
}

OnboardingStepRoute.propTypes = {
  step: PropTypes.oneOf(["PERSONA", "EMPRESA"]).isRequired,
  children: PropTypes.node.isRequired,
};

/**
 * Manda al paso pendiente del onboarding antes de abrir el dashboard.
 * @param {Object} props Propiedades del componente.
 * @param {React.ReactNode} props.children Contenido protegido.
 * @returns {JSX.Element}
 */
function CompletedOnboardingRoute({ children }) {
  const step = getOnboardingStep();
  if (step) {
    return <Navigate to={ONBOARDING_STEP_PATHS[step]} replace />;
  }

  return children;
}

CompletedOnboardingRoute.propTypes = {
  children: PropTypes.node.isRequired,
};

function RootEntry() {
  if (hasValidToken()) {
    return <Navigate to={resolveSessionHome()} replace />;
  }

  return (
    <RouteSuspense>
      <PublicLayout>
        <Inicio />
      </PublicLayout>
    </RouteSuspense>
  );
}

function LoginPage() {
  return (
    <RouteSuspense>
      <PublicLayout>
        <Login />
      </PublicLayout>
    </RouteSuspense>
  );
}

function RegisterPage() {
  return (
    <RouteSuspense>
      <PublicLayout>
        <Register />
      </PublicLayout>
    </RouteSuspense>
  );
}

function ForgotPasswordPage() {
  return (
    <RouteSuspense>
      <PublicLayout>
        <ForgotPassword />
      </PublicLayout>
    </RouteSuspense>
  );
}

function ResetPasswordPage() {
  return (
    <RouteSuspense>
      <PublicLayout>
        <ResetPassword />
      </PublicLayout>
    </RouteSuspense>
  );
}

function VerifyPage() {
  return (
    <RouteSuspense>
      <PublicLayout>
        <Verify />
      </PublicLayout>
    </RouteSuspense>
  );
}

function OnboardingPersonaPage() {
  return (
    <OnboardingStepRoute step="PERSONA">
      <RouteSuspense>
        <OnboardingLayout>
          <FormRegistroPersona />
        </OnboardingLayout>
      </RouteSuspense>
    </OnboardingStepRoute>
  );
}

function OnboardingEmpresaPage() {
  return (
    <OnboardingStepRoute step="EMPRESA">
      <RouteSuspense>
        <OnboardingLayout>
          <FormRegistroEmpresa />
        </OnboardingLayout>
      </RouteSuspense>
    </OnboardingStepRoute>
  );
}

function ChangePasswordInitialPage() {
  return (
    <ProtectedRoute>
      <RouteSuspense>
        <OnboardingLayout>
          <ChangePasswordInitial />
        </OnboardingLayout>
      </RouteSuspense>
    </ProtectedRoute>
  );
}

function ProtectedDashboardPage() {
  return (
    <ProtectedRoute>
      <CompletedOnboardingRoute>
        <RouteSuspense>
          <AppLayout />
        </RouteSuspense>
      </CompletedOnboardingRoute>
    </ProtectedRoute>
  );
}

export const dashboardModulePaths = buildDashboardModulePaths(moduleRegistry);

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
    {
      element: <ProtectedDashboardPage />,
      children: [
        { path: "dashboard", element: <DashboardHomePage /> },
        { path: ":dashboardSection/:moduleKey", element: <DashboardModulePage /> },
        { path: ":dashboardEntry", element: <DashboardSectionPage /> },
        { path: "*", element: <DashboardNotFoundPage /> },
      ],
    },
  ],
  { basename },
);

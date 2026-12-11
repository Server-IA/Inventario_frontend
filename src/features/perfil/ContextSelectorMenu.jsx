/*=============================================================================
 Nombre del archivo : ContextSelectorMenu.jsx
 Descripcion        : Selector contextual de empresa y rol para el navbar.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-11 | 0.5.0   | Cesar Medina         | Crea selector contextual    |
 |            |         |                      | con cambio rápido y modal.  |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Divider,
  ListSubheader,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import SwapHorizRoundedIcon from "@mui/icons-material/SwapHorizRounded";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import MessageSnackBar from "@/components/MessageSnackBar.jsx";
import RoleSwitcherModal from "./RoleSwitcherModal.jsx";
import {
  fetchQuickContextOptions,
  getGroupedContextOptions,
  switchSessionContext,
} from "./contextSwitcher.utils.js";
import { useTranslation } from "react-i18next";

export default function ContextSelectorMenu({ compact = false }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialEmpresaId, setModalInitialEmpresaId] = useState(null);
  const [modalInitialRolId, setModalInitialRolId] = useState(null);
  const [switchingKey, setSwitchingKey] = useState("");
  const [contextOptions, setContextOptions] = useState(() => getGroupedContextOptions());
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [message, setMessage] = useState({
    open: false,
    severity: "",
    text: "",
  });

  useEffect(() => {
    const refresh = async () => {
      setContextOptions(getGroupedContextOptions());

      try {
        setLoadingOptions(true);
        const freshOptions = await fetchQuickContextOptions();
        setContextOptions(freshOptions);
      } catch {
        setContextOptions(getGroupedContextOptions());
      } finally {
        setLoadingOptions(false);
      }
    };

    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("auth:updated", refresh);
    window.addEventListener("focus", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("auth:updated", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const activeContext = contextOptions?.activeContext ?? {};
  const selectorLabel = [activeContext?.empresaNombre, activeContext?.rolNombre]
    .filter(Boolean)
    .join(" · ");
  const companyInitials = String(activeContext?.empresaNombre || "IU")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");

  const currentRoles = useMemo(
    () =>
      (contextOptions?.currentCompanyRoles ?? []).filter(
        (item) => String(item?.rolId) !== String(activeContext?.rolId),
      ),
    [contextOptions?.currentCompanyRoles, activeContext?.rolId],
  );

  const otherCompanies = contextOptions?.otherCompanies ?? [];
  const menuSurfaceSx = {
    mt: 1.1,
    borderRadius: 3.5,
    overflow: "hidden",
    border: `1px solid ${alpha(theme.palette.divider, 0.16)}`,
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha("#1a2a28", 0.96)
        : alpha("#dfeae6", 0.98),
    boxShadow:
      theme.palette.mode === "dark"
        ? "0 18px 40px rgba(0,0,0,0.34)"
        : "0 18px 40px rgba(17,66,50,0.16)",
    backdropFilter: "blur(10px)",
  };
  const sectionCardSx = {
    mx: 1,
    my: 0.4,
    borderRadius: 2.5,
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.background.paper, 0.72)
        : alpha(theme.palette.common.white, 0.82),
    boxShadow:
      theme.palette.mode === "dark"
        ? "0 10px 24px rgba(0,0,0,0.18)"
        : "0 10px 22px rgba(17,66,50,0.08)",
  };
  const itemIconSx = {
    width: 30,
    height: 30,
    mr: 1.25,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.common.white, 0.08)
        : alpha(theme.palette.primary.main, 0.08),
    color:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.common.white, 0.82)
        : theme.palette.primary.dark,
  };

  const handleClose = () => setAnchorEl(null);

  const openRoleSelectorModal = ({ empresaId = null, rolId = null } = {}) => {
    setModalInitialEmpresaId(empresaId);
    setModalInitialRolId(rolId);
    setModalOpen(true);
    handleClose();
  };

  const handleSwitch = async ({ empresaId, rolId, label }) => {
    const key = `${empresaId}:${rolId}`;

    try {
      setSwitchingKey(key);
      await switchSessionContext({ empresaId, rolId, rememberAsDefault: false });
      setMessage({
        open: true,
        severity: "success",
        text: t("common.contextSwitcher.switched", {
          defaultValue: "Ahora estás trabajando en {{label}}.",
          label,
        }),
      });
      handleClose();
      window.location.reload();
    } catch (error) {
      const backendMessage =
        error?.response?.data?.message ??
        error?.response?.data?.detail ??
        error?.response?.data?.mensaje ??
        error?.message ??
        t(
          "common.contextSwitcher.switchError",
          "No fue posible cambiar el contexto en este momento.",
        );

      setMessage({
        open: true,
        severity: "error",
        text: backendMessage,
      });
    } finally {
      setSwitchingKey("");
    }
  };

  const handleCompanyQuickAction = async (company) => {
    if (!company?.empresaId) return;

    if (company?.shouldOpenRoleSelector || !company?.preferredRolId) {
      openRoleSelectorModal({
        empresaId: company?.empresaId,
        rolId: company?.preferredRolId,
      });
      return;
    }

    await handleSwitch({
      empresaId: company.empresaId,
      rolId: company.preferredRolId,
      label: `${company.empresaNombre} · ${company.preferredRolNombre}`,
    });
  };

  return (
    <>
      <Button
        aria-label={selectorLabel || t("common.contextSwitcher.buttonLabel")}
        aria-controls={anchorEl ? "context-selector-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={anchorEl ? "true" : undefined}
        color="inherit"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        endIcon={<KeyboardArrowDownIcon />}
        sx={{
          minWidth: compact ? 180 : 280,
          maxWidth: compact ? 240 : 360,
          px: compact ? 1 : 1.25,
          py: 0.72,
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.common.white, 0.16)}`,
          backgroundColor: alpha(theme.palette.common.white, 0.075),
          color: theme.palette.common.white,
          textTransform: "none",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
          boxShadow: `0 10px 22px ${alpha("#000000", theme.palette.mode === "dark" ? 0.2 : 0.12)}`,
          "&:hover": {
            backgroundColor: alpha(theme.palette.common.white, 0.13),
            borderColor: alpha(theme.palette.common.white, 0.22),
            boxShadow: `0 12px 26px ${alpha("#000000", theme.palette.mode === "dark" ? 0.24 : 0.16)}`,
          },
          "& .MuiButton-endIcon": {
            ml: 0.25,
            mr: 0,
            color: alpha(theme.palette.common.white, 0.84),
          },
        }}
      >
        <Box
          sx={{
            minWidth: 0,
            display: "flex",
            alignItems: "center",
            gap: 1,
            textAlign: "left",
          }}
        >
          <Box
            sx={{
              width: compact ? 30 : 34,
              height: compact ? 30 : 34,
              borderRadius: "50%",
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              fontSize: compact ? "0.72rem" : "0.78rem",
              fontWeight: 800,
              color: theme.palette.primary.dark,
              backgroundColor: alpha(theme.palette.common.white, 0.92),
            }}
          >
            {companyInitials || "IU"}
          </Box>
          <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
            <Typography
              component="span"
              sx={{
                fontSize: compact ? "0.76rem" : "0.84rem",
                fontWeight: 700,
                lineHeight: 1.15,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {activeContext?.empresaNombre || t("common.contextSwitcher.buttonLabel")}
            </Typography>
            <Typography
              component="span"
              sx={{
                fontSize: compact ? "0.66rem" : "0.74rem",
                lineHeight: 1.1,
                color: alpha(theme.palette.common.white, 0.82),
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {activeContext?.rolNombre || t("common.contextSwitcher.withoutRole")}
            </Typography>
          </Box>
        </Box>
      </Button>

      <Menu
        id="context-selector-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        MenuListProps={{
          sx: {
            width: compact ? 280 : 360,
            py: 0.9,
          },
        }}
        PaperProps={{
          sx: menuSurfaceSx,
        }}
      >
        <Box sx={{ ...sectionCardSx, p: 1.6 }}>
          <Typography
            variant="caption"
            sx={{
              color: theme.palette.mode === "dark" ? alpha(theme.palette.common.white, 0.64) : "text.secondary",
            }}
          >
            {t("common.contextSwitcher.activeContext")}
          </Typography>
          <Typography variant="body2" fontWeight={700} sx={{ mt: 0.35 }}>
            {selectorLabel || t("common.contextSwitcher.buttonLabel")}
          </Typography>
          {activeContext?.isSystemAdministrator ? (
            <Typography
              variant="caption"
              sx={{
                display: "inline-flex",
                mt: 0.9,
                px: 1,
                py: 0.35,
                borderRadius: 999,
                color: theme.palette.mode === "dark" ? "#d7f4e6" : theme.palette.primary.dark,
                backgroundColor:
                  theme.palette.mode === "dark"
                    ? alpha("#7fd7b2", 0.14)
                    : alpha("#2f7d5c", 0.12),
                fontWeight: 700,
              }}
            >
              {t("common.profile.systemAdminAccess")}
            </Typography>
          ) : null}
        </Box>

        {contextOptions?.hasSingleContext ? (
          <Box sx={{ ...sectionCardSx, p: 1.6 }}>
            <Typography variant="body2" color="text.secondary">
              {t("common.profile.singleContextHint")}
            </Typography>
          </Box>
        ) : (
          <>
            <ListSubheader
              disableSticky
              sx={{
                bgcolor: "transparent",
                color: "text.secondary",
                fontWeight: 800,
                letterSpacing: 0.35,
                lineHeight: 1.2,
                textTransform: "uppercase",
              }}
            >
              {t("common.contextSwitcher.changeRoleSection")}
            </ListSubheader>
            {loadingOptions ? (
              <MenuItem disabled sx={{ ...sectionCardSx, opacity: 1, py: 1.2 }}>
                <Typography variant="body2" color="text.secondary">
                  {t("common.labels.loading")}
                </Typography>
              </MenuItem>
            ) : currentRoles.length > 0 ? (
              currentRoles.map((role) => {
                const key = `${role.empresaId}:${role.rolId}`;
                return (
                  <MenuItem
                    key={key}
                    disabled={switchingKey === key}
                    onClick={() =>
                      handleSwitch({
                        empresaId: role.empresaId,
                        rolId: role.rolId,
                        label: `${activeContext?.empresaNombre ?? ""} · ${role.rolNombre ?? ""}`,
                      })
                    }
                    sx={{
                      ...sectionCardSx,
                      py: 1.2,
                      px: 1.2,
                    }}
                  >
                    <Box sx={itemIconSx}>
                      <SwapHorizRoundedIcon fontSize="small" color="action" />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {role.rolNombre}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {t("common.contextSwitcher.currentCompanyHelper", {
                          company: activeContext?.empresaNombre ?? "",
                        })}
                      </Typography>
                    </Box>
                  </MenuItem>
                );
              })
            ) : (
              <MenuItem disabled sx={{ ...sectionCardSx, opacity: 1, py: 1.2 }}>
                <Typography variant="body2" color="text.secondary">
                  {t("common.contextSwitcher.withoutAvailableRoles")}
                </Typography>
              </MenuItem>
            )}

            <ListSubheader
              disableSticky
              sx={{
                bgcolor: "transparent",
                color: "text.secondary",
                mt: 0.35,
                fontWeight: 800,
                letterSpacing: 0.35,
                lineHeight: 1.2,
                textTransform: "uppercase",
              }}
            >
              {t("common.contextSwitcher.otherCompaniesSection")}
            </ListSubheader>
            {loadingOptions ? (
              <MenuItem disabled sx={{ ...sectionCardSx, opacity: 1, py: 1.2 }}>
                <Typography variant="body2" color="text.secondary">
                  {t("common.labels.loading")}
                </Typography>
              </MenuItem>
            ) : otherCompanies.length > 0 ? (
              otherCompanies.map((company) => {
                const key = `${company.empresaId}:${company.preferredRolId}`;
                return (
                  <MenuItem
                    key={company.empresaId}
                    disabled={
                      (!company.preferredRolId && !company.shouldOpenRoleSelector) ||
                      switchingKey === key
                    }
                    onClick={() => handleCompanyQuickAction(company)}
                    sx={{
                      ...sectionCardSx,
                      py: 1.2,
                      px: 1.2,
                    }}
                  >
                    <Box sx={itemIconSx}>
                      <BusinessOutlinedIcon fontSize="small" color="action" />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {company.empresaNombre}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {company.shouldOpenRoleSelector
                          ? t("common.contextSwitcher.selectRoleHint")
                          : company.preferredRolNombre || t("common.contextSwitcher.withoutRole")}
                      </Typography>
                    </Box>
                  </MenuItem>
                );
              })
            ) : (
              <MenuItem disabled sx={{ ...sectionCardSx, opacity: 1, py: 1.2 }}>
                <Typography variant="body2" color="text.secondary">
                  {t("common.contextSwitcher.withoutAvailableCompanies")}
                </Typography>
              </MenuItem>
            )}

            <MenuItem
              onClick={() => openRoleSelectorModal()}
              sx={{
                ...sectionCardSx,
                mt: 0.8,
                py: 1.25,
                px: 1.2,
                backgroundColor:
                  theme.palette.mode === "dark"
                    ? alpha("#7fd7b2", 0.1)
                    : alpha("#2f7d5c", 0.09),
              }}
            >
              <Box
                sx={{
                  ...itemIconSx,
                  backgroundColor:
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.common.white, 0.12)
                      : alpha(theme.palette.primary.main, 0.12),
                }}
              >
                <VisibilityOutlinedIcon fontSize="small" color="action" />
              </Box>
              <Typography variant="body2" fontWeight={700}>
                {t("common.contextSwitcher.viewAll")}
              </Typography>
            </MenuItem>
          </>
        )}
      </Menu>

      <RoleSwitcherModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialEmpresaId={modalInitialEmpresaId}
        initialRolId={modalInitialRolId}
        onSwitched={() => window.location.reload()}
      />

      <MessageSnackBar {...message} setMessage={setMessage} />
    </>
  );
}

ContextSelectorMenu.propTypes = {
  compact: PropTypes.bool,
};

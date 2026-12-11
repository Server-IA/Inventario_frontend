import React, { useMemo, useState, useCallback, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  FormControlLabel,
  Paper,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import PropTypes from "prop-types";
import SearchIcon from "@mui/icons-material/Search";
import MessageSnackBar from "@/components/MessageSnackBar.jsx";
import { getActiveContextInfo } from "@/lib/auth.js";
import {
  fetchContextSearchResults,
  getStoredContextAssignments,
  switchSessionContext,
} from "./contextSwitcher.utils.js";
import { useTranslation } from "react-i18next";

const formatContextLabel = ({ empresaNombre = "", rolNombre = "" } = {}) =>
  [empresaNombre, rolNombre].filter(Boolean).join(" · ");

const getRoleCountLabel = (count, t) =>
  count === 1
    ? t("common.contextSwitcher.roleCountSingle", { count })
    : t("common.contextSwitcher.roleCountPlural", { count });

const normalizeSearchText = (value = "") =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export default function RoleSwitcherModal({
  open,
  onClose,
  onSwitched,
  initialEmpresaId = null,
  initialRolId = null,
  rememberAsDefault = false,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const activeContext = getActiveContextInfo();
  const modalSurfaceSx = {
    borderRadius: isMobile ? "24px 24px 0 0" : 4,
    overflow: "hidden",
    backgroundColor: theme.palette.mode === "dark" ? "#1a2a28" : "#dfeae6",
    border: `1px solid ${alpha(theme.palette.divider, 0.18)}`,
    boxShadow:
      theme.palette.mode === "dark"
        ? "0 26px 60px rgba(0,0,0,0.42)"
        : "0 26px 60px rgba(17,66,50,0.18)",
  };
  const cardSurfaceSx = {
    borderRadius: 3,
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.background.paper, 0.78)
        : alpha(theme.palette.common.white, 0.88),
    boxShadow:
      theme.palette.mode === "dark"
        ? "0 14px 30px rgba(0,0,0,0.22)"
        : "0 12px 26px rgba(17,66,50,0.10)",
  };
  const sectionTitleSx = {
    fontSize: "0.78rem",
    fontWeight: 800,
    letterSpacing: 0.35,
    textTransform: "uppercase",
    color:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.common.white, 0.68)
        : alpha(theme.palette.text.primary, 0.68),
  };

  const roles = useMemo(() => {
    const raw = getStoredContextAssignments();
    return raw
      .map((item) => ({
        ...item,
        empresaId: Number(item.empresaId),
        rolId: Number(item.rolId),
      }))
      .filter((item) => Number.isFinite(item.empresaId) && Number.isFinite(item.rolId));
  }, []);

  const companies = useMemo(() => {
    const map = new Map();

    roles.forEach((role) => {
      const company = map.get(role.empresaId) ?? {
        empresaId: role.empresaId,
        empresaNombre: role.empresaNombre,
        roles: [],
      };

      company.roles.push(role);
      map.set(role.empresaId, company);
    });

    return [...map.values()]
      .map((company) => ({
        ...company,
        roleCount: company.roles.length,
        isCurrent: Number(company.empresaId) === Number(activeContext?.empresaId),
        roles: [...company.roles].sort((left, right) => {
          const leftScore = Number(left?.rolId) === Number(activeContext?.rolId) ? -1 : 0;
          const rightScore = Number(right?.rolId) === Number(activeContext?.rolId) ? -1 : 0;

          return (
            leftScore - rightScore ||
            String(left?.rolNombre ?? "").localeCompare(String(right?.rolNombre ?? ""))
          );
        }),
      }))
      .sort((left, right) => {
        const leftScore = left.isCurrent ? -1 : 0;
        const rightScore = right.isCurrent ? -1 : 0;

        return (
          leftScore - rightScore ||
          String(left?.empresaNombre ?? "").localeCompare(String(right?.empresaNombre ?? ""))
        );
      });
  }, [roles, activeContext?.empresaId, activeContext?.rolId]);

  const [empresaId, setEmpresaId] = useState(null);
  const [rolId, setRolId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchResponse, setSearchResponse] = useState(null);
  const [rememberAsDefaultChecked, setRememberAsDefaultChecked] = useState(
    Boolean(rememberAsDefault),
  );
  const [message, setMessage] = useState({
    open: false,
    severity: "info",
    text: "",
  });

  useEffect(() => {
    if (!open) return;
    setSearchTerm("");
    setSearchResponse(null);
    setRememberAsDefaultChecked(Boolean(rememberAsDefault));

    const normalizedEmpresaId = Number(initialEmpresaId);
    const normalizedRolId = Number(initialRolId);
    const currentEmpresaId = Number(activeContext?.empresaId);
    const currentRolId = Number(activeContext?.rolId);

    const nextEmpresaId =
      Number.isFinite(normalizedEmpresaId) && normalizedEmpresaId > 0
        ? normalizedEmpresaId
        : Number.isFinite(currentEmpresaId) && currentEmpresaId > 0
          ? currentEmpresaId
          : companies[0]?.empresaId ?? null;

    setEmpresaId(nextEmpresaId);

    const rolesForCompany =
      companies.find((company) => Number(company?.empresaId) === Number(nextEmpresaId))?.roles ?? [];

    if (Number.isFinite(normalizedRolId) && normalizedRolId > 0) {
      setRolId(normalizedRolId);
      return;
    }

    if (
      Number(nextEmpresaId) === Number(currentEmpresaId) &&
      rolesForCompany.some((item) => Number(item?.rolId) === Number(currentRolId))
    ) {
      setRolId(currentRolId);
      return;
    }

    if (rolesForCompany.length === 1) {
      setRolId(rolesForCompany[0]?.rolId ?? null);
      return;
    }

    setRolId(null);
  }, [
    open,
    initialEmpresaId,
    initialRolId,
    companies,
    activeContext?.empresaId,
    activeContext?.rolId,
    rememberAsDefault,
  ]);

  useEffect(() => {
    if (!open) return undefined;

    let cancelled = false;
    const normalizedSearch = normalizeSearchText(searchTerm);

    const loadSearchResults = async () => {
      try {
        setLoadingSearch(true);
        const results = await fetchContextSearchResults(normalizedSearch);
        if (cancelled) return;
        setSearchResponse(results);
      } catch (error) {
        if (cancelled) return;
        setSearchResponse(null);

        const detail =
          error?.response?.data?.mensaje ??
          error?.response?.data?.message ??
          error?.response?.data?.detail ??
          error?.message ??
          t(
            "common.contextSwitcher.searchError",
            "No fue posible consultar el contexto en este momento.",
          );

        setMessage({
          open: true,
          severity: "error",
          text: detail,
        });
      } finally {
        if (!cancelled) {
          setLoadingSearch(false);
        }
      }
    };

    loadSearchResults();

    return () => {
      cancelled = true;
    };
  }, [open, searchTerm, t]);

  const companiesToRender = useMemo(() => {
    const sourceCompanies = searchResponse ? searchResponse.empresas : companies;
    return [...sourceCompanies].sort((left, right) => {
      const leftScore = left?.isCurrent ? -1 : 0;
      const rightScore = right?.isCurrent ? -1 : 0;
      return (
        leftScore - rightScore ||
        String(left?.empresaNombre ?? "").localeCompare(String(right?.empresaNombre ?? ""))
      );
    });
  }, [searchResponse, companies]);
  const noSearchResults = Boolean(searchResponse?.sinResultados) || companiesToRender.length === 0;
  const searchEmptyMessage =
    searchResponse?.mensaje ||
    t(
      "common.contextSwitcher.searchEmpty",
      "No se encontraron empresas o roles que coincidan con la búsqueda.",
    );
  const systemAdminEnabled =
    searchResponse?.administradorSistema ?? activeContext?.isSystemAdministrator ?? false;
  const systemAdminIndicator =
    searchResponse?.indicativoAdministradorSistema ||
    t(
      "common.contextSwitcher.systemAdminIndicatorDefault",
      "Administrador del Sistema: puedes cambiar a cualquier empresa activa.",
    );
  const totalCompanies =
    searchResponse?.totalEmpresas ||
    (companiesToRender.length > 0 ? companiesToRender.length : companies.length);

  useEffect(() => {
    if (!open) return;
    if (companiesToRender.length === 0) return;

    const selectedStillVisible = companiesToRender.some(
      (company) => Number(company?.empresaId) === Number(empresaId),
    );

    if (!selectedStillVisible) {
      const fallbackCompany = companiesToRender[0] ?? null;
      const currentEmpresaId = Number(activeContext?.empresaId);
      const currentRolId = Number(activeContext?.rolId);

      setEmpresaId(fallbackCompany?.empresaId ?? null);

      if (
        Number(fallbackCompany?.empresaId) === Number(currentEmpresaId) &&
        (fallbackCompany?.roles ?? []).some((role) => Number(role?.rolId) === Number(currentRolId))
      ) {
        setRolId(currentRolId);
      } else if ((fallbackCompany?.roles ?? []).length === 1) {
        setRolId(fallbackCompany.roles[0]?.rolId ?? null);
      } else {
        setRolId(null);
      }
    }
  }, [open, companiesToRender, empresaId, activeContext?.empresaId, activeContext?.rolId]);

  const selectedCompany = useMemo(
    () => companiesToRender.find((company) => Number(company?.empresaId) === Number(empresaId)) ?? null,
    [companiesToRender, empresaId],
  );

  const selectedRole = useMemo(
    () => selectedCompany?.roles?.find((role) => Number(role?.rolId) === Number(rolId)) ?? null,
    [selectedCompany, rolId],
  );

  const currentContextLabel = formatContextLabel(activeContext);
  const nextContextLabel = formatContextLabel({
    empresaNombre: selectedCompany?.empresaNombre,
    rolNombre: selectedRole?.rolNombre,
  });
  const sameContext =
    Number(empresaId) === Number(activeContext?.empresaId) &&
    Number(rolId) === Number(activeContext?.rolId);
  const canSaveAsDefaultOnly = sameContext && rememberAsDefaultChecked;

  const doSwitch = useCallback(
    async ({ empresaId: empId, rolId: rId }) => {
      const company =
        companiesToRender.find((item) => Number(item?.empresaId) === Number(empId)) ??
        companies.find((item) => Number(item?.empresaId) === Number(empId));
      const rol =
        company?.roles?.find((item) => Number(item?.rolId) === Number(rId)) ??
        roles.find((item) => item.empresaId === Number(empId) && item.rolId === Number(rId));

      await switchSessionContext({
        empresaId: Number(empId),
        rolId: Number(rId),
        rememberAsDefault: rememberAsDefaultChecked,
        contextMeta: {
          empresaNombre: company?.empresaNombre ?? "",
          rolNombre: rol?.rolNombre ?? "",
        },
      });

      if (onSwitched) onSwitched();
      onClose();
    },
    [companiesToRender, companies, roles, onSwitched, onClose, rememberAsDefaultChecked],
  );

  const handleConfirm = async () => {
    if (empresaId == null || rolId == null) return;
    try {
      setSubmitting(true);
      await doSwitch({ empresaId, rolId });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        err?.response?.data?.mensaje ||
        err?.message ||
        t(
          "common.contextSwitcher.switchError",
          "No fue posible cambiar el contexto en este momento.",
        );
      setMessage({
        open: true,
        severity: "error",
        text: msg,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmpresaClick = (eId) => {
    setEmpresaId(eId);
    const rolesDeEmpresa =
      companiesToRender.find((company) => Number(company?.empresaId) === Number(eId))?.roles ?? [];
    if (rolesDeEmpresa.length === 1) {
      setRolId(rolesDeEmpresa[0].rolId);
    } else {
      setRolId(null);
    }
  };

  const handleRolClick = (nextRolId) => setRolId(nextRolId);

  const renderCompanyCard = (company) => {
    const isSelected = Number(company?.empresaId) === Number(empresaId);

    return (
      <Card
        key={company.empresaId}
        sx={{
          ...cardSurfaceSx,
          minWidth: isMobile ? 200 : "auto",
          borderRadius: 2,
          backgroundColor: isSelected
            ? theme.palette.mode === "dark"
              ? alpha(theme.palette.primary.main, 0.12)
              : alpha(theme.palette.primary.main, 0.07)
            : cardSurfaceSx.backgroundColor,
          boxShadow: isSelected
            ? theme.palette.mode === "dark"
              ? "0 10px 18px rgba(0,0,0,0.24)"
              : "0 10px 18px rgba(17,66,50,0.12)"
            : cardSurfaceSx.boxShadow,
          transition: "box-shadow 160ms ease, background-color 160ms ease",
        }}
      >
        <CardActionArea onClick={() => handleEmpresaClick(company.empresaId)}>
          <CardContent sx={{ p: 1 }}>
            <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="flex-start">
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" fontWeight={700} noWrap sx={{ fontSize: "0.84rem" }}>
                  {company.empresaNombre}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    mt: 0.2,
                    fontSize: "0.68rem",
                    lineHeight: 1.25,
                    color: "text.secondary",
                  }}
                >
                  {getRoleCountLabel(company.roleCount, t)}
                </Typography>
              </Box>
              {company.isCurrent ? (
                <Chip
                  size="small"
                  label={t("common.contextSwitcher.currentBadge")}
                  sx={{
                    height: 20,
                    "& .MuiChip-label": {
                      px: 0.8,
                      fontSize: "0.68rem",
                    },
                    fontWeight: 700,
                    color: theme.palette.primary.dark,
                    backgroundColor: alpha(theme.palette.primary.main, 0.16),
                  }}
                />
              ) : null}
            </Stack>
          </CardContent>
        </CardActionArea>
      </Card>
    );
  };

  const renderRoleCard = (role) => {
    const isSelected = Number(role?.rolId) === Number(rolId);
    const isCurrentRole = Boolean(role?.enUso) || (
      Number(role?.empresaId) === Number(activeContext?.empresaId) &&
      Number(role?.rolId) === Number(activeContext?.rolId)
    );

    return (
      <Card
        key={`${role.empresaId}-${role.rolId}`}
        sx={{
          ...cardSurfaceSx,
          borderRadius: 2,
          backgroundColor: isSelected
            ? theme.palette.mode === "dark"
              ? alpha(theme.palette.primary.main, 0.12)
              : alpha(theme.palette.primary.main, 0.07)
            : cardSurfaceSx.backgroundColor,
          boxShadow: isSelected
            ? theme.palette.mode === "dark"
              ? "0 10px 18px rgba(0,0,0,0.24)"
              : "0 10px 18px rgba(17,66,50,0.12)"
            : cardSurfaceSx.boxShadow,
          transition: "box-shadow 160ms ease, background-color 160ms ease",
        }}
      >
        <CardActionArea onClick={() => handleRolClick(role.rolId)}>
          <CardContent sx={{ p: 1 }}>
            <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="flex-start">
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" fontWeight={700} noWrap sx={{ fontSize: "0.84rem" }}>
                  {role.rolNombre}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    mt: 0.2,
                    fontSize: "0.68rem",
                    lineHeight: 1.25,
                    color: "text.secondary",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {role.rolDescripcion ||
                    t("common.contextSwitcher.roleDescriptionFallback")}
                </Typography>
                {role.rolCodigo ? (
                  <Typography
                    variant="caption"
                    sx={{
                      display: "block",
                      mt: 0.25,
                      fontSize: "0.66rem",
                      lineHeight: 1.2,
                      color:
                        theme.palette.mode === "dark"
                          ? alpha(theme.palette.common.white, 0.72)
                          : alpha(theme.palette.text.primary, 0.72),
                      fontWeight: 700,
                    }}
                  >
                    {t("common.contextSwitcher.roleCodeLabel", { code: role.rolCodigo })}
                  </Typography>
                ) : null}
              </Box>
              {isCurrentRole ? (
                <Chip
                  size="small"
                  label={t("common.contextSwitcher.inUseBadge")}
                  sx={{
                    height: 20,
                    "& .MuiChip-label": {
                      px: 0.8,
                      fontSize: "0.68rem",
                    },
                    fontWeight: 700,
                    color: theme.palette.primary.dark,
                    backgroundColor: alpha(theme.palette.primary.main, 0.16),
                  }}
                />
              ) : null}
            </Stack>
          </CardContent>
        </CardActionArea>
      </Card>
    );
  };

  const renderSummary = ({ compact = false } = {}) => (
    <Paper
      sx={{
        ...cardSurfaceSx,
        p: 1.4,
      }}
    >
      <Stack
        direction={compact ? "column" : "row"}
        spacing={compact ? 1 : 1.2}
        alignItems={compact ? "stretch" : "center"}
        flexWrap={compact ? "nowrap" : isMobile ? "wrap" : "nowrap"}
      >
        <Paper
          sx={{
            flex: 1,
            p: 1.2,
            borderRadius: 2.5,
            backgroundColor:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.common.white, 0.05)
                : alpha(theme.palette.primary.main, 0.06),
          }}
        >
          <Typography sx={sectionTitleSx}>{t("common.contextSwitcher.nowLabel")}</Typography>
          <Typography variant="body2" fontWeight={700} sx={{ mt: 0.45 }}>
            {currentContextLabel || t("common.contextSwitcher.withoutRole")}
          </Typography>
        </Paper>
        <Typography
          variant="body2"
          fontWeight={800}
          textAlign="center"
          sx={{
            color: "text.secondary",
            alignSelf: compact ? "center" : "auto",
          }}
        >
          →
        </Typography>
        <Paper
          sx={{
            flex: 1,
            p: 1.2,
            borderRadius: 2.5,
            backgroundColor:
              theme.palette.mode === "dark"
                ? alpha("#7fd7b2", 0.08)
                : alpha("#2f7d5c", 0.09),
          }}
        >
          <Typography sx={sectionTitleSx}>{t("common.contextSwitcher.newLabel")}</Typography>
          <Typography variant="body2" fontWeight={700} sx={{ mt: 0.45 }}>
            {nextContextLabel || t("common.contextSwitcher.selectContextHint")}
          </Typography>
        </Paper>
      </Stack>
    </Paper>
  );

  const confirmButtonLabel = submitting
    ? t("common.contextSwitcher.switching")
    : canSaveAsDefaultOnly
      ? t("common.contextSwitcher.saveDefaultAction")
      : sameContext
      ? t("common.contextSwitcher.sameContext")
      : rememberAsDefaultChecked
        ? t("common.contextSwitcher.changeAndSaveDefault", {
            role: selectedRole?.rolNombre,
          })
      : selectedRole?.rolNombre
        ? t("common.contextSwitcher.changeToRole", {
            role: selectedRole.rolNombre,
          })
        : t("common.contextSwitcher.selectRoleAction");

  const disableConfirm =
    submitting || !selectedCompany || !selectedRole || (sameContext && !rememberAsDefaultChecked);

  const renderRememberAsDefaultOption = () => (
    <Paper
      sx={{
        ...cardSurfaceSx,
        p: 1.25,
      }}
    >
      <FormControlLabel
        sx={{
          m: 0,
          alignItems: "flex-start",
          "& .MuiFormControlLabel-label": {
            width: "100%",
          },
        }}
        control={
          <Checkbox
            checked={rememberAsDefaultChecked}
            onChange={(event) => setRememberAsDefaultChecked(event.target.checked)}
            sx={{ pt: 0.1 }}
          />
        }
        label={
          <Box sx={{ pt: 0.2 }}>
            <Typography variant="body2" fontWeight={700}>
              {t("common.contextSwitcher.rememberAsDefaultLabel")}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.2 }}>
              {t("common.contextSwitcher.rememberAsDefaultHelp")}
            </Typography>
          </Box>
        }
      />
    </Paper>
  );

  const renderBody = () => (
    <Stack spacing={2.2}>
      {companies.length === 0 && !searchResponse ? (
        <Stack
          alignItems="center"
          justifyContent="center"
          sx={{
            p: 4,
            ...cardSurfaceSx,
          }}
        >
          <Typography variant="h6" fontWeight={800}>
            {t("common.contextSwitcher.withoutAvailableCompaniesTitle")}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.7, textAlign: "center" }}>
            {t("common.contextSwitcher.withoutAvailableCompaniesBody")}
          </Typography>
        </Stack>
      ) : (
        <>
          {isMobile ? (
            <Stack spacing={1.5}>
              <Paper sx={{ ...cardSurfaceSx, p: 1.5 }}>
                <Typography variant="h6" fontWeight={800}>
                  {t("common.contextSwitcher.modalTitle")}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.45 }}>
                  {t("common.contextSwitcher.mobileCurrentContext", {
                    context: currentContextLabel,
                  })}
                </Typography>
                {systemAdminEnabled ? (
                  <Paper
                    sx={{
                      mt: 1.1,
                      p: 1.2,
                      borderRadius: 2.5,
                      backgroundColor:
                        theme.palette.mode === "dark"
                          ? alpha(theme.palette.primary.main, 0.16)
                          : alpha(theme.palette.primary.main, 0.10),
                    }}
                  >
                    <Typography sx={sectionTitleSx}>
                      {t("common.contextSwitcher.systemAdminBadge")}
                    </Typography>
                    <Typography variant="body2" fontWeight={700} sx={{ mt: 0.45 }}>
                      {systemAdminIndicator}
                    </Typography>
                  </Paper>
                ) : null}
              </Paper>

              <Box>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Typography sx={sectionTitleSx}>
                    {t("common.contextSwitcher.companyListTitle")}
                  </Typography>
                  <Chip
                    size="small"
                    label={t("common.contextSwitcher.companyCount", {
                      count: totalCompanies,
                    })}
                    sx={{
                      fontWeight: 700,
                      backgroundColor:
                        theme.palette.mode === "dark"
                          ? alpha(theme.palette.common.white, 0.08)
                          : alpha(theme.palette.primary.main, 0.10),
                    }}
                  />
                </Stack>
                {loadingSearch ? (
                  <Paper sx={{ ...cardSurfaceSx, p: 1.4, mt: 1.1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {t("common.contextSwitcher.searching", "Buscando...")}
                    </Typography>
                  </Paper>
                ) : companiesToRender.length > 0 ? (
                  <Stack
                    direction="row"
                    spacing={1.2}
                    sx={{
                      mt: 1.1,
                      overflowX: "auto",
                      px: 1.2,
                      pt: 1.2,
                      pb: 1.2,
                    }}
                  >
                    {companiesToRender.map((company) => renderCompanyCard(company))}
                  </Stack>
                ) : (
                  <Paper sx={{ ...cardSurfaceSx, p: 1.4, mt: 1.1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {searchEmptyMessage}
                    </Typography>
                  </Paper>
                )}
              </Box>

              <Box>
                <Typography sx={sectionTitleSx}>
                  {t("common.contextSwitcher.roleListTitle")}
                </Typography>
                <Stack spacing={1.1} sx={{ mt: 1.1, px: 1.1, pt: 1.1, pb: 1.1 }}>
                  {loadingSearch ? (
                    <Paper sx={{ ...cardSurfaceSx, p: 1.6 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t("common.contextSwitcher.searching", "Buscando...")}
                      </Typography>
                    </Paper>
                  ) : selectedCompany?.roles?.length ? (
                    selectedCompany.roles.map((role) => renderRoleCard(role))
                  ) : noSearchResults ? (
                    <Paper sx={{ ...cardSurfaceSx, p: 1.6 }}>
                      <Typography variant="body2" color="text.secondary">
                        {searchEmptyMessage}
                      </Typography>
                    </Paper>
                  ) : (
                    <Paper sx={{ ...cardSurfaceSx, p: 1.6 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t("common.contextSwitcher.selectCompanyHint")}
                      </Typography>
                    </Paper>
                  )}
                </Stack>
              </Box>

              {renderSummary({ compact: true })}
              {renderRememberAsDefaultOption()}
            </Stack>
          ) : (
            <Paper sx={{ ...cardSurfaceSx, p: 1.6 }}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "320px minmax(0, 1fr)",
                  height: "min(68vh, 540px)",
                  minHeight: 430,
                  borderRadius: 2.6,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    p: 1.6,
                    display: "flex",
                    flexDirection: "column",
                    minHeight: 0,
                    borderRight: `1px solid ${alpha(theme.palette.divider, 0.18)}`,
                  }}
                >
                  <Typography variant="h6" fontWeight={800}>
                    {t("common.contextSwitcher.modalTitle")}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 0.45,
                      color:
                        theme.palette.mode === "dark"
                          ? alpha(theme.palette.common.white, 0.7)
                          : "text.secondary",
                    }}
                  >
                    {t("common.contextSwitcher.currentContextLine", {
                      context: currentContextLabel,
                    })}
                  </Typography>
                  {systemAdminEnabled ? (
                    <Paper
                      sx={{
                        ...cardSurfaceSx,
                        mt: 1.2,
                        p: 1.25,
                        backgroundColor:
                          theme.palette.mode === "dark"
                            ? alpha(theme.palette.primary.main, 0.16)
                            : alpha(theme.palette.primary.main, 0.10),
                      }}
                    >
                      <Typography sx={sectionTitleSx}>
                        {t("common.contextSwitcher.systemAdminBadge")}
                      </Typography>
                      <Typography variant="body2" fontWeight={700} sx={{ mt: 0.45 }}>
                        {systemAdminIndicator}
                      </Typography>
                    </Paper>
                  ) : null}

                  <TextField
                    fullWidth
                    size="small"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder={t("common.contextSwitcher.searchPlaceholder")}
                    sx={{ mt: 1.5 }}
                    InputProps={{
                      startAdornment: (
                        <SearchIcon
                          fontSize="small"
                          sx={{ mr: 1, color: "text.secondary" }}
                        />
                      ),
                    }}
                  />

                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ mt: 1.5 }}
                  >
                    <Typography sx={sectionTitleSx}>
                      {t("common.contextSwitcher.companyListTitle")}
                    </Typography>
                    <Chip
                      size="small"
                      label={t("common.contextSwitcher.companyCount", {
                        count: totalCompanies,
                      })}
                      sx={{
                        fontWeight: 700,
                        backgroundColor:
                          theme.palette.mode === "dark"
                            ? alpha(theme.palette.common.white, 0.08)
                            : alpha(theme.palette.primary.main, 0.10),
                      }}
                    />
                  </Stack>
                  <Box
                    sx={{
                      mt: 1.1,
                      flex: 1,
                      minHeight: 0,
                      overflowY: "auto",
                      pt: 0.85,
                      pb: 0.85,
                      pl: 0.85,
                      pr: 1.05,
                    }}
                  >
                    <Stack spacing={0.85}>
                      {loadingSearch ? (
                        <Paper sx={{ ...cardSurfaceSx, p: 1.4 }}>
                          <Typography variant="body2" color="text.secondary">
                            {t("common.contextSwitcher.searching", "Buscando...")}
                          </Typography>
                        </Paper>
                      ) : companiesToRender.length > 0 ? (
                        companiesToRender.map((company) => renderCompanyCard(company))
                      ) : (
                        <Paper sx={{ ...cardSurfaceSx, p: 1.4 }}>
                          <Typography variant="body2" color="text.secondary">
                            {searchEmptyMessage}
                          </Typography>
                        </Paper>
                      )}
                    </Stack>
                  </Box>
                </Box>

                <Box
                  sx={{
                    p: 1.6,
                    display: "flex",
                    flexDirection: "column",
                    minHeight: 0,
                  }}
                >
                  <Typography sx={sectionTitleSx}>
                    {t("common.contextSwitcher.roleListTitle")}
                  </Typography>
                  <Box
                    sx={{
                      mt: 1.1,
                      flex: 1,
                      minHeight: 0,
                      overflowY: "auto",
                      pt: 0.85,
                      pb: 0.85,
                      pl: 0.85,
                      pr: 1.05,
                    }}
                  >
                    <Stack spacing={0.85}>
                      {loadingSearch ? (
                        <Paper sx={{ ...cardSurfaceSx, p: 1.6 }}>
                          <Typography variant="body2" color="text.secondary">
                            {t("common.contextSwitcher.searching", "Buscando...")}
                          </Typography>
                        </Paper>
                      ) : selectedCompany?.roles?.length ? (
                        selectedCompany.roles.map((role) => renderRoleCard(role))
                      ) : noSearchResults ? (
                        <Paper sx={{ ...cardSurfaceSx, p: 1.6 }}>
                          <Typography variant="body2" color="text.secondary">
                            {searchEmptyMessage}
                          </Typography>
                        </Paper>
                      ) : (
                        <Paper sx={{ ...cardSurfaceSx, p: 1.6 }}>
                          <Typography variant="body2" color="text.secondary">
                            {companiesToRender.length > 0
                              ? t("common.contextSwitcher.selectCompanyHint")
                              : searchEmptyMessage}
                          </Typography>
                        </Paper>
                      )}
                    </Stack>
                  </Box>

                  <Box sx={{ mt: "auto", pt: 1.4 }}>
                    {renderSummary()}
                    <Box sx={{ mt: 1.2 }}>{renderRememberAsDefaultOption()}</Box>
                    <Box sx={{ mt: 1.2 }}>
                      {renderFooter({ alignRight: true, insidePanel: true })}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Paper>
          )}
        </>
      )}
    </Stack>
  );

  const renderFooter = ({ alignRight = false, insidePanel = false } = {}) => (
    <Stack
      spacing={1.2}
      sx={{
        width: "100%",
        mt: insidePanel ? "auto" : 0,
      }}
    >
      <Divider flexItem />
      <Stack
        direction={isMobile ? "column-reverse" : "row"}
        spacing={1.2}
        justifyContent={alignRight && !isMobile ? "flex-end" : "flex-start"}
        alignItems="stretch"
      >
        <Button
          onClick={onClose}
          disabled={submitting}
          sx={{ minWidth: 120, borderRadius: 999 }}
        >
          {t("common.actions.cancel")}
        </Button>
        <Button
          variant="contained"
          disabled={disableConfirm}
          onClick={handleConfirm}
          sx={{ minWidth: 220, borderRadius: 999 }}
        >
          {confirmButtonLabel}
        </Button>
      </Stack>
    </Stack>
  );

  const titleContent = (
    <Box sx={{ pb: isMobile ? 0.4 : 0 }}>
      {isMobile ? (
        <Box
          sx={{
            width: 44,
            height: 5,
            borderRadius: 999,
            mx: "auto",
            mb: 1.2,
            backgroundColor: alpha(theme.palette.text.primary, 0.18),
          }}
        />
      ) : null}
      {isMobile ? (
        <>
          <Typography variant="h6" fontWeight={800} textAlign="center">
            {t("common.contextSwitcher.modalTitle")}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              mt: 0.55,
              textAlign: "center",
              color:
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.common.white, 0.7)
                  : "text.secondary",
            }}
          >
            {t("common.contextSwitcher.modalSubtitle")}
          </Typography>
        </>
      ) : null}
    </Box>
  );

  if (isMobile) {
    return (
      <>
        <Drawer
          anchor="bottom"
          open={open}
          onClose={onClose}
          PaperProps={{
            sx: {
              ...modalSurfaceSx,
              maxHeight: "92vh",
            },
          }}
        >
          <Box sx={{ p: 2 }}>
            {titleContent}
            <Box sx={{ mt: 1.2, maxHeight: "68vh", overflowY: "auto", pr: 0.2 }}>
              {renderBody()}
            </Box>
            <Box sx={{ mt: 1.6 }}>{renderFooter()}</Box>
          </Box>
        </Drawer>

        <MessageSnackBar message={message} setMessage={setMessage} />
      </>
    );
  }

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            ...modalSurfaceSx,
            maxWidth: 1120,
          },
        }}
      >
        <DialogTitle sx={{ pt: 2.2, pb: 0.8, px: 2.2 }}>{titleContent}</DialogTitle>
        <DialogContent
          sx={{
            pt: 0.6,
            px: 2.2,
            pb: 2.2,
          }}
        >
          {renderBody()}
        </DialogContent>
        <DialogActions sx={{ display: "none" }} />
      </Dialog>

      <MessageSnackBar message={message} setMessage={setMessage} />
    </>
  );
}

RoleSwitcherModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSwitched: PropTypes.func,
  initialEmpresaId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  initialRolId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  rememberAsDefault: PropTypes.bool,
};

import { describe, it, expect } from "vitest";
import UsuarioForm from "../../features/usuario/UsuarioForm.jsx";

describe("Issue #319 - FormUsuario layout y definición de componentes", () => {
  it("exporta FormUsuario como componente funcional React válido con PropTypes definidos", () => {
    expect(typeof UsuarioForm).toBe("function");
    expect(UsuarioForm.propTypes).toBeDefined();
    expect(UsuarioForm.propTypes.open).toBeDefined();
    expect(UsuarioForm.propTypes.onClose).toBeDefined();
  });
});

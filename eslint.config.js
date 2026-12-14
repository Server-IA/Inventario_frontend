import globals from "globals";
import pluginJs from "@eslint/js";
import pluginReact from "eslint-plugin-react";


/** @type {import('eslint').Linter.Config[]} */
export default [
  { ignores: ["dist/**", "docs/**", "coverage/**"] },
  {files: ["**/*.{js,mjs,cjs,jsx}"]},
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        Intl: "readonly",
      },
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },
  pluginJs.configs.recommended,
  pluginReact.configs.flat.recommended,
  {
    // Scripts de las skills: corren en Node, no en el navegador.
    files: [".agents/**/*.{js,mjs,cjs}"],
    languageOptions: { globals: { ...globals.node } },
  },
];
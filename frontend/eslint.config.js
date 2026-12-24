import globals from "globals";
import pluginReact from "eslint-plugin-react";

export default [
  { ignores: ["dist/**", "test-puppet/**"] },
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.es2021,
        ...globals.jest
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true
        }
      }
    },
    plugins: {
      react: pluginReact
    },
    rules: {
      "no-undef": "error",
      "no-dupe-keys": "error",
      "react/jsx-no-undef": "error"
    }
  }
];

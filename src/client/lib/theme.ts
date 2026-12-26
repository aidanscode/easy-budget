import { createColorScheme, createLocalStorage } from "@ui-sdk/core";

/** Follows the system until the visitor picks light or dark. index.html reads the same key. */
export const colorScheme = createColorScheme({
	global: true,
	storage: createLocalStorage("color-scheme"),
});

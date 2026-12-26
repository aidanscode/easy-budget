import { createColorScheme, createLocalStorage } from "@ui-sdk/core";

export const colorScheme = createColorScheme({
	global: true,
	// index.html reads this key too.
	storage: createLocalStorage("color-scheme"),
});

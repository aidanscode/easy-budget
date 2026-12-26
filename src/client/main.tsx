import { Preferences } from "@ui-sdk/react/preferences";
import { createRoot } from "react-dom/client";
import { App } from "./app.tsx";
import { colorScheme } from "./lib/theme.ts";
import "./styles.css";

const root = document.querySelector("#root");
if (!root) {
	throw new Error("Missing #root element");
}
createRoot(root).render(
	<Preferences preferences={[colorScheme]}>
		<App />
	</Preferences>,
);

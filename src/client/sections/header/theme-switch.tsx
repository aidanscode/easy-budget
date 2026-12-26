import { usePreference } from "@ui-sdk/react/preferences";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { colorScheme } from "../../lib/theme.ts";

const THEMES = [
	{ value: "system", label: "System theme", iconPath: "M4 5h16v11H4zM9 20h6M12 16v4" },
	{
		value: "light",
		label: "Light theme",
		iconPath:
			"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5",
	},
	{
		value: "dark",
		label: "Dark theme",
		iconPath: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z",
	},
] as const;

export function ThemeSwitch() {
	const { value } = usePreference(colorScheme);

	return (
		<SegmentedControl
			aria-label="Theme"
			value={value}
			onValueChange={selectTheme}
			className="relative isolate inline-flex rounded-lg bg-white/10 p-0.5"
		>
			<SegmentedControlIndicator className="absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-1 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-md bg-white/20 transition-[left] not-data-visible:hidden motion-reduce:transition-none" />
			{THEMES.map(({ value: theme, label, iconPath }) => (
				<SegmentedControlItem
					key={theme}
					value={theme}
					aria-label={label}
					title={label}
					className="rounded-md p-1.5 text-white/70 hover:text-white focus-visible:outline-2 focus-visible:outline-white data-checked:text-white"
				>
					<ThemeIcon path={iconPath} />
				</SegmentedControlItem>
			))}
		</SegmentedControl>
	);
}

function selectTheme(value: string | null) {
	const theme = THEMES.find((option) => option.value === value);
	if (theme) {
		colorScheme.set(theme.value);
	}
}

function ThemeIcon({ path }: { path: string }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			className="size-4 fill-none stroke-current stroke-2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={path} />
		</svg>
	);
}

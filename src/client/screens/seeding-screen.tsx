import { CenteredScreen } from "../components/centered-screen.tsx";

export function SeedingScreen() {
	return (
		<CenteredScreen>
			<Spinner />
			<p role="status" className="font-medium">
				Seeding your demo environment…
			</p>
			<p className="text-sm text-emerald-100/80">
				You&rsquo;re getting your own private budget to play with.
			</p>
		</CenteredScreen>
	);
}

function Spinner() {
	return (
		<div
			aria-hidden="true"
			className="mb-2 size-8 animate-spin rounded-full border-3 border-white/20 border-t-white motion-reduce:animate-pulse"
		/>
	);
}

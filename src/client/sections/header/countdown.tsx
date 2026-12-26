import { useEffect, useState } from "react";

const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;

type CountdownProps = {
	expiresAt: number;
	onExpire: () => void;
};

export function Countdown({ expiresAt, onExpire }: CountdownProps) {
	const msLeft = useMsUntil(expiresAt);
	const hasExpired = msLeft <= 0;

	useEffect(() => {
		if (hasExpired) {
			onExpire();
		}
	}, [hasExpired, onExpire]);

	return (
		<span className="text-emerald-100/90 tabular-nums">
			Demo resets in {formatTimeLeft(msLeft)}
		</span>
	);
}

function useMsUntil(timestamp: number): number {
	const [msLeft, setMsLeft] = useState(() => timestamp - Date.now());

	useEffect(() => {
		const timer = setInterval(() => {
			setMsLeft(timestamp - Date.now());
		}, SECOND_MS);
		return () => clearInterval(timer);
	}, [timestamp]);

	return msLeft;
}

function formatTimeLeft(msLeft: number): string {
	const minutes = Math.ceil(msLeft / MINUTE_MS);
	return minutes > 1 ? `${minutes} min` : "under a minute";
}

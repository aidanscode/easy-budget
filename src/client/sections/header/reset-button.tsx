import {
	AlertDialog,
	AlertDialogBackdrop,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog";

const DIALOG_BUTTON =
	"rounded-lg px-3.5 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function ResetButton({ onReset }: { onReset: () => Promise<void> }) {
	return (
		<AlertDialog>
			<AlertDialogTrigger className="rounded-lg bg-white/10 px-3 py-1.5 font-medium hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
				Reset demo
			</AlertDialogTrigger>
			<AlertDialogBackdrop className="fixed inset-0 bg-black/50" />
			<AlertDialogContent className="fixed inset-0 m-auto h-fit w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-surface p-6 text-ink shadow-xl">
				<AlertDialogTitle className="font-semibold">Reset this demo?</AlertDialogTitle>
				<AlertDialogDescription className="mt-2 text-sm text-muted">
					Your changes will be deleted, and you&rsquo;ll get a fresh budget and another hour.
				</AlertDialogDescription>
				<div className="mt-6 flex justify-end gap-2">
					<AlertDialogClose className={`${DIALOG_BUTTON} hover:bg-track`}>Cancel</AlertDialogClose>
					<AlertDialogClose
						value="confirm"
						onClick={() => void onReset()}
						className={`${DIALOG_BUTTON} bg-emerald-700 text-white hover:bg-emerald-800`}
					>
						Reset demo
					</AlertDialogClose>
				</div>
			</AlertDialogContent>
		</AlertDialog>
	);
}

/* Custom in-app dialogs — replaces native alert()/confirm()/prompt().
 * Promise-based so callers can `await` the user's choice:
 *   await notify("Saved!")                    → OK button
 *   await notifyError("Something failed")     → red OK button
 *   (await confirmAction("Delete?"))          → true = confirmed
 *   (await promptValue("New name?", old))     → string | null (cancelled)
 */

export type AlertKind = "info" | "success" | "error" | "confirm" | "prompt";

export interface AlertDetail {
  label: string;
  value: string;
}

export interface AlertOptions {
  /** Extra WHO / WHERE rows shown inside the box. */
  details?: AlertDetail[];
  /** Custom text for the confirm button. */
  confirmLabel?: string;
}

export interface AlertRequest {
  id: number;
  kind: AlertKind;
  message: string;
  details?: AlertDetail[];
  confirmLabel?: string;
  defaultValue?: string;
  resolve: (value: boolean | string | null) => void;
}

type Listener = (req: AlertRequest | null) => void;

let nextId = 1;
let current: AlertRequest | null = null;
const listeners = new Set<Listener>();
const queue: AlertRequest[] = [];

function emit() {
  listeners.forEach((fn) => fn(current));
}

function push(req: Omit<AlertRequest, "id" | "resolve"> & { resolve: AlertRequest["resolve"] }): Promise<boolean | string | null> {
  return new Promise((resolve) => {
    const full: AlertRequest = { ...req, id: nextId++, resolve };
    if (current) {
      queue.push(full);
    } else {
      current = full;
      emit();
    }
  });
}

function settle(value: boolean | string | null) {
  if (!current) return;
  current.resolve(value);
  current = queue.shift() ?? null;
  emit();
}

export function subscribeAlert(fn: Listener): () => void {
  listeners.add(fn);
  fn(current);
  return () => {
    listeners.delete(fn);
  };
}

export function dismissAlert(value: boolean | string | null = null) {
  settle(value);
}

/** Info dialog with a single OK button. */
export function notify(message: string, opts?: AlertOptions): Promise<null> {
  return push({ kind: "info", message, details: opts?.details, resolve: () => {} }).then(() => null);
}

/** Green success dialog. */
export function notifySuccess(message: string, opts?: AlertOptions): Promise<null> {
  return push({ kind: "success", message, details: opts?.details, resolve: () => {} }).then(() => null);
}

/** Red error dialog. */
export function notifyError(message: string, opts?: AlertOptions): Promise<null> {
  return push({ kind: "error", message, details: opts?.details, resolve: () => {} }).then(() => null);
}

/** Yes/No dialog with optional WHO/WHERE detail rows. Resolves true when confirmed. */
export function confirmAction(message: string, opts?: AlertOptions): Promise<boolean> {
  return push({
    kind: "confirm",
    message,
    details: opts?.details,
    confirmLabel: opts?.confirmLabel,
    resolve: () => {},
  }).then((v) => v === true);
}

/** Text-input dialog. Resolves the typed text, or null when cancelled. */
export function promptValue(message: string, defaultValue = ""): Promise<string | null> {
  return push({ kind: "prompt", message, defaultValue, resolve: () => {} }).then((v) =>
    typeof v === "string" ? v : null
  );
}

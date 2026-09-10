/* Tiny event bus so any page can send a question to the floating Rishi panel. */

export function askRishi(question: string): void {
  window.dispatchEvent(new CustomEvent<string>("rishi:ask", { detail: question }));
}

export function openRishi(): void {
  window.dispatchEvent(new CustomEvent("rishi:open"));
}

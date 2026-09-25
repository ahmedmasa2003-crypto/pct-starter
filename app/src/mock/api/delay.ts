// A small artificial delay so the demo UI shows its loading states
// (skeletons, spinners) the same way it will once a real network call is
// there — instead of every mock response resolving instantly.
export function delay(ms = 250): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const STEPS = [
  { title: "Download", body: "Open this page on your Android phone or tablet and tap Download. The file is an APK, Android's app package." },
  { title: "Open it", body: "Tap the finished download in your notifications, or find it in the Files app under Downloads." },
  {
    title: "Allow the install",
    body: "Android asks once whether your browser may install apps. Turn on Allow from this source, then go back.",
  },
  {
    title: "Install",
    body: "Tap Install. Play Protect may say it doesn't recognise the developer, because the app isn't on the Play Store yet: choose Install anyway.",
  },
];

/** Numbered steps for sideloading an APK. */
export function InstallSteps() {
  return (
    <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((s, i) => (
        <li key={s.title} className="border-t border-[var(--line)] pt-5">
          <span className="font-mono text-[11px] text-accent-deep [.theme-dark_&]:text-accent">{String(i + 1).padStart(2, "0")}</span>
          <p className="mt-2 text-h3 font-medium">{s.title}</p>
          <p className="mt-2 text-[var(--muted-fg)]">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

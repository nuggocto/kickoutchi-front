type Line = { kind: "cmd" | "out" | "dim" | "ok"; text: string };
const cmd = (text: string): Line => ({ kind: "cmd", text });
const out = (text: string): Line => ({ kind: "out", text });
const dim = (text: string): Line => ({ kind: "dim", text });
const ok = (text: string): Line => ({ kind: "ok", text });

export const COMMANDS: {
  id: string;
  title: string;
  body: string;
  href: string;
  link: string;
  lines: Line[];
}[] = [
  {
    id: "list",
    title: "Find the owners",
    body: "Check ports 3000 and 5173 in one scan. Add --json to pass the results to a script.",
    href: "/docs/cli",
    link: "List and filter ports",
    lines: [
      cmd("kick list --port 3000,5173"),
      out("PROTO  ADDRESS    PORT  PID    PROCESS  STATE"),
      out("TCP    127.0.0.1  3000  18422  node     LISTEN"),
      out("TCP    127.0.0.1  5173  21077  vite     LISTEN"),
    ],
  },
  {
    id: "inspect",
    title: "Inspect the process tree",
    body: "Check which workers belong to a dev server and preview the command to stop the whole tree.",
    href: "/docs/scoped-kills",
    link: "Inspect and scoped kills",
    lines: [
      cmd("kick inspect --port 3000"),
      out("Target: PID 18422 (node)"),
      out("  Command: node server.mjs"),
      out("  Ports: TCP 127.0.0.1:3000"),
      dim("  … ancestors and siblings"),
      out("Tree (3 processes):"),
      out("  PID 18422 (node) [TCP 127.0.0.1:3000]"),
      out("    PID 18431 (vite)"),
      out("    PID 18444 (esbuild)"),
      ok("To terminate this tree: kick kill --pid 18422 --tree"),
    ],
  },
  {
    id: "why",
    title: "Explain bind failures",
    body: "Find out why a port won’t bind. Kickoutchi tests the address directly, even when the OS hides the owner.",
    href: "/docs/watch-and-why",
    link: "Understand bind failures",
    lines: [
      cmd("kick why 3000"),
      out("TCP 127.0.0.1:3000  in use by PID 18422 (node)"),
      ok("TCP [::1]:3000      free"),
      dim("add --verbose for every probe, evidence item, and gap"),
    ],
  },
  {
    id: "watch",
    title: "Watch it change",
    body: "Follow a port as servers start, stop, or change hands. Each change prints on its own line.",
    href: "/docs/watch-and-why",
    link: "Watch ports live",
    lines: [
      cmd("kick watch --port 5173"),
      out("BIND TCP 127.0.0.1:5173 listen owners=21077 filter=matched certainty=proven"),
      out("RELEASE TCP 127.0.0.1:5173 listen owners=21077 filter=matched certainty=proven"),
      dim("  … observed timestamps trimmed"),
    ],
  },
  {
    id: "kill",
    title: "Kick it out",
    body: "Stop a process by its ID. Kickoutchi asks for confirmation, sends the signal, then checks that the process exited.",
    href: "/docs/safety",
    link: "How confirmation works",
    lines: [
      cmd("kick kill --pid 18422"),
      out("Terminate PID 18422 (node)"),
      out("Scope: process"),
      out("Ports: TCP 127.0.0.1:3000"),
      out("Command: kill 18422"),
      out("Type y to confirm, or press Enter to cancel: y"),
      ok("sent SIGTERM to PID 18422 (node)"),
      ok("PID 18422 (node) exited"),
      ok("confirmed target ports are no longer visible"),
    ],
  },
];

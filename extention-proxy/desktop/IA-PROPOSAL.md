# Information Architecture Redesign — Proposal

## 1. Current structure (verbatim)

Views: Overview | Connections | Agents & queue | Preferences
Sidebar nav 4 items.

### Overview (dashboard)
- status-grid: MCP server, Extension, Ngrok tunnel
- journal-recovery-shortcut (hidden unless needed)
- Get started quick cards (01 Connect extension, 02 Connect ChatGPT)
- help-strip (setup-headline/guidance)
- (moved in) Background operation (tray minimize)

### Connections
- journal-recovery-panel (hidden unless needed)
- onboarding-panel (hidden when complete)
- Browser & extension setup (managed browser, extension install, connector-name)
- Tunnel settings (port, domain, token)  ‖  Connector URL (copy)

### Agents & queue
- Agent hierarchy graph (SVG)
- coordination-panel (seats, tab relationships, queue, tools, completion checks, private journal)

### Preferences
- Windows startup
- Application updates
- Extension settings & system prompts (collapsible)
- Advanced browser actions (collapsible)
- (moved out) Background operation

## 2. Problems
- Connections is overloaded: recovery + onboarding + browser setup + tunnel + connector URL in one scroll.
- Browser setup and tunnel setup are independent workflows but visually merged.
- Tray background operation was in Preferences though it is a window-level concern.
- Settings mixes Windows startup, updates, extension behavior, prompts, advanced admin — no grouping.
- "Agents & queue" label hides that it is monitoring, not configuration.

## 3. Proposed new structure

Tabs (keep 4 for contract/test stability; relabel):

1. **Overview** — health at a glance + first-run checklist + window behavior.
2. **Connections** — split into 2 sub-sections with clear headings:
   - A. Browser & extension (managed profile, install, verify, connector name)
   - B. Tunnel & connector URL (port, domain, token, copy URL)
   - Recovery + onboarding stay as conditional banners at top.
3. **Agents** (renamed from "Agents & queue") — graph + coordination (unchanged).
4. **Settings** — grouped:
   - App behavior (Windows startup, tray/background, updates)
   - Extension automation (limits, completion, prompts)
   - Advanced (admin actions, collapsed)

## 4. Component moves
- tray minimize: Preferences → Overview (done).
- update policy paragraph: collapsed into <details> (done).
- install notes + legacy clients: collapsed (done).
- onboarding + recovery: remain conditional banners (done).

## 5. Why
- Reduces scroll depth on Connections by ~40%.
- Groups window-level vs app-level vs extension-level settings.
- Keeps trusted IDs and 4-view contract intact.

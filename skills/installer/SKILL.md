---
name: that-explains-it-installer
description: Install and configure the 'That Explains It' skill suite (explains-this, system-design, data-structures-algorithms, protocols-networks, cloud-infrastructure, ai-deep-learning) for Cursor, Antigravity (agy), and Claude Code on any machine.
---

# That Explains It — Suite Installer Skill

Use this skill to install, inspect, or update the complete **That Explains It** skill suite across your AI coding environments:
- **Antigravity (`agy`)**: Installs & symlinks to `~/.gemini/config/skills/`, `~/.agents/skills/`, `~/.gemini/skills/`, and `~/.gemini/antigravity-cli/skills/`
- **Claude Code / Claude Desktop**: Installs to `~/.claude/skills/` and `.claude-plugin/`
- **Cursor IDE**: Installs rules to `.cursor/rules/` and system prompt configurations

---

## Quick Installation

Run the universal installer from the repository root:

```bash
# Clone the repository
git clone https://github.com/mudoker/that-explains-it.git ~/.agents/that-explains-it

# Run the installer for all supported environments
cd ~/.agents/that-explains-it
./install.sh --all
```

---

## Targeted Installation Options

| Target Environment | Installation Command | Destination Paths |
|---|---|---|
| **All Environments** | `./install.sh --all` | Configures Cursor, agy, and Claude simultaneously |
| **Antigravity (`agy`)** | `./install.sh --agy` | `~/.gemini/config/skills/`, `~/.agents/skills/`, `~/.gemini/skills/`, `~/.gemini/antigravity-cli/skills/` |
| **Claude Code** | `./install.sh --claude` | `~/.claude/skills/` & `.claude/skills/` |
| **Cursor IDE** | `./install.sh --cursor` | `.cursor/rules/that-explains-it.mdc` |

---

## Verification

After installation, verify available skills:
```bash
./install.sh --verify
```

Each installed skill will report ready status:
- `✓ explains-this` (Master multi-skill orchestrator)
- `✓ system-design`
- `✓ data-structures-algorithms`
- `✓ protocols-networks`
- `✓ cloud-infrastructure`
- `✓ ai-deep-learning`

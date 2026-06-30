# PHERIX Configuration Directory

This directory contains PHERIX-specific configuration files.

## Files

### `pherixrules`
Main rules file that customizes PHERIX's behavior. This file is created automatically when you first open a workspace with PHERIX installed.

**Edit this file to:**
- Define coding standards
- Set project-specific guidelines
- Customize AI behavior
- Add team conventions

**Example:**
```markdown
# My Custom Rules

## Coding Style
- Use TypeScript strict mode
- Prefer functional components
- Always add tests for new features

## Project Standards
- Use Tailwind CSS for styling
- Follow atomic design principles
```

### `rules/` (Optional)
Advanced users can create a `rules/` subdirectory with multiple `.md` files for better organization:

```
.pherix/
├── pherixrules           ← Quick personal rules
└── rules/
    ├── core-rules.md     ← Team standards
    ├── coding-style.md   ← Coding preferences
    └── project-context.md ← Project info
```

## Commands

Access these via Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`):

- `PHERIX: Create Custom Rules File` - Creates/opens `pherixrules`
- `PHERIX: Create Custom Rules Directory` - Creates `rules/` with examples
- `PHERIX: Open Custom Rules` - Quick picker to open any rules file

## How It Works

1. Rules are loaded automatically before each AI conversation
2. They're injected into the system prompt
3. Changes are detected and reloaded automatically
4. Both `pherixrules` and `rules/*.md` files are combined

## Version Control

**For personal preferences:**
```gitignore
.pherix/pherixrules
```

**For team standards:**
Commit `.pherix/rules/` to share with your team.

## Learn More

See the main README.md for detailed documentation and examples.

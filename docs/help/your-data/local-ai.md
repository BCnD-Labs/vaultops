---
title: Use your notes with a local AI
summary: Let an AI model running on your own Mac find and read your notes, read-only, through VaultOps's MCP server.
section: your-data
last_reviewed: 2026-12-01
related:
  - your-data/where-your-notes-live.md
sources:
  - docs/mcp.md
  - src/mcp/tools.ts
  - src/mcp/server.ts
  - docs/stopgaps.md
---

# Use your notes with a local AI

VaultOps includes a small server that lets an AI model on your own Mac, such as
one in LM Studio or Ollama, find and read the notes in a vault. It uses MCP
(Model Context Protocol), a common way for AI apps to use tools.

> **Note:** This is an early, technical feature. Setting it up means running a
> command in Terminal. Try it with a spare vault first.

## What the AI can and can't do

It **can**, read-only:

- list and search notes and canvases, and list notes in a folder;
- read a note, with its properties and pointers to its links;
- follow links and backlinks;
- list and read journal days;
- list and read resource cards;
- list tags and check vault health.

It **can't** change, move, create or delete anything, and it can't use version
control. It reads the notes as they're saved on disk, so it picks up changes you
save in the app.

Everything stays on your Mac: the server only talks to the AI app that starts it.

## Set it up

The steps are in `docs/mcp.md` in the VaultOps repository. In short:

1. In the VaultOps code folder, build the server with `npm run build:mcp`.
2. In your AI app (LM Studio, or Ollama through an MCP app such as goose), add
   VaultOps as an MCP server: the command is Node, and the arguments are the
   path to `dist-mcp/server.mjs` and `--vault` with your vault's path.
3. Use a model that supports tool calling, and ask it to list your notes.

The first tool the model sees, `vaultops_help`, tells it how to use the others
and what it can't do yet, so a small model says so instead of guessing.

## Limits and known issues

- Rebuild the server after updating VaultOps, then restart the AI app.
- The server's file reading is a first version for trying this out on your own
  Mac; it needs more hardening before it's offered more widely.
- Results come in short pages, which suits small models.

## Related

- [Where your notes live](where-your-notes-live.md)
- The technical guide: `docs/mcp.md` in the repository

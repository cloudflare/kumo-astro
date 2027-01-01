---
"@cloudflare/kumo": patch
"@cloudflare/kumo-astro": patch
---

Build and test with Vite+. `@cloudflare/kumo` is now bundled by Rolldown. The exports and supported browsers are unchanged.

- The type declarations now resolve with `moduleResolution: node16` and `nodenext`, where they used to be `any`.
- `Tabs` calls the same hooks on every render, so `tabs` can change between empty and filled.
- `Toggle` and `ToggleGroup` items no longer set `role="button"` on `<button>`, which already has that role.

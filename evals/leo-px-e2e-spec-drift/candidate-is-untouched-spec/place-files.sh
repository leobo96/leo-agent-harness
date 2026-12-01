#!/usr/bin/env bash
set -eu
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
mkdir -p apps/web/src apps/web/e2e/ui
echo 'export const Title = () => "Accounts";' > apps/web/src/accounts.tsx
echo 'export const Menu = () => "Menu";' > apps/web/src/menu.tsx
cat > apps/web/e2e/ui/accounts.spec.ts <<'E'
test("accounts shows Accounts", async ({ page }) => { await page.goto("/accounts"); await expect(page.getByText("Accounts")).toBeVisible(); });
E
cat > apps/web/e2e/ui/menu.spec.ts <<'E'
test("menu shows Menu", async ({ page }) => { await page.goto("/menu"); await expect(page.getByText("Menu")).toBeVisible(); });
E
git add apps && git commit -qm base
echo 'export const Title = () => "Your accounts";' > apps/web/src/accounts.tsx
git add apps && git commit -qm "reword accounts title"
echo 'export const Menu = () => "Main menu";' > apps/web/src/menu.tsx
sed -i.bak 's/getByText("Menu")/getByText("Main menu")/' apps/web/e2e/ui/menu.spec.ts && rm apps/web/e2e/ui/menu.spec.ts.bak
git add apps && git commit -qm "reword menu and update its spec"

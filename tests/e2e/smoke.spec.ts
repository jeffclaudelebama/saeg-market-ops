import { test, expect } from "@playwright/test";

async function login(page: import("@playwright/test").Page, role: string, nom: string) {
  await page.goto("/auth");
  await page.getByLabel("Rôle").selectOption(role);
  await page.getByPlaceholder("Ex: Jean Mbina").fill(nom);
  await page.getByPlaceholder("••••").fill("1234");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL("**/dashboard", { timeout: 5000 });
}

test("RBAC + workflow + sync + admin (QHSE)", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("SAEG MARKET OPS")).toBeVisible();
  await page.waitForURL("**/auth", { timeout: 5000 });
  await page.getByLabel("Rôle").selectOption("QHSE");
  await page.getByPlaceholder("Ex: Jean Mbina").fill("Equipe QHSE");
  await page.getByPlaceholder("••••").fill("1234");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByText("Tableau de Bord")).toBeVisible();

  await page.getByRole("link", { name: /QHSE/i }).click();
  await page.waitForURL("**/modules/qhse");
  await expect(page.getByText("Checklist QHSE étendue")).toBeVisible();

  const qhseItems = [
    "Surface propre avant ouverture",
    "Ustensiles nettoyés",
    "Thermomètre fonctionnel",
    "Produits frais < 4°C",
    "Glacière fermée / saine",
    "Poubelles identifiées",
    "Sacs de rechange disponibles",
    "Aucun déchet organique au sol",
    "Gel hydroalcoolique disponible",
    "Point d’eau disponible",
    "Badges vendeurs visibles",
    "Charte vendeurs acceptée",
    "Surface de découpe propre",
    "Séparation cru / cuit",
    "Stockage hors sol",
    "Emballages intacts"
  ];

  for (const label of qhseItems) {
    await page.getByRole("button", { name: new RegExp(label) }).first().click();
  }

  await page.getByRole("button", { name: /^Valider$/ }).click();
  await page.getByRole("button", { name: /Soumettre/ }).click();
  await expect(page.getByText(/lecture seule/i)).toBeVisible();

  await page.getByLabel("Déconnexion").click();
  await login(page, "SUPERVISEUR", "Chef Terrain");

  await page.getByRole("link", { name: /QHSE/i }).click();
  await page.waitForURL("**/modules/qhse");
  await page.getByRole("button", { name: /Verrouiller/ }).click();
  await expect(page.getByText(/État: Verrouillé/i)).toBeVisible();

  await page.getByLabel("Synchroniser").click();

  await page.goto("/admin/global");
  await expect(page.getByText(/Dashboard Global/i)).toBeVisible();
});

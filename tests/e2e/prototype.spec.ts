import { expect, test } from "@playwright/test";

const SCHERMEN = [
  "/overzicht",
  "/planning",
  "/planning/tijdlijn",
  "/agenda",
  "/ruimtes",
  "/assistent",
  "/meer",
  "/instellingen",
];

test.describe("prototype", () => {
  for (const pad of SCHERMEN) {
    test(`${pad} laadt zonder fouten en zonder horizontaal scrollen`, async ({ page }) => {
      const fouten: string[] = [];
      page.on("pageerror", (e) => fouten.push(String(e)));
      page.on("console", (m) => m.type() === "error" && fouten.push(m.text()));
      await page.goto(pad);
      await expect(page.getByTestId("voorbeeld-banner")).toBeVisible();
      await expect(page.locator("h1")).toBeVisible();
      const overloop = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overloop).toBeLessThanOrEqual(0);
      expect(fouten).toEqual([]);
    });
  }

  test("uitloop melden toont eerst de gevolgen en past pas na bevestigen toe", async ({ page }) => {
    await page.goto("/planning");
    await page
      .getByRole("button", { name: /Wanden en plafonds stucen/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Loopt uit" }).click();
    await page.getByLabel("Hoeveel werkdagen later?").fill("8");
    await page.getByRole("button", { name: "Bekijk gevolgen" }).click();

    const voorbeeld = page.getByTestId("impactvoorbeeld");
    await expect(voorbeeld.getByText("3 activiteiten verschuiven")).toBeVisible();
    // De handmatig vastgelegde vloerlegger schuift niet stil mee.
    await expect(voorbeeld.getByText("Eiken vloer leggen")).toBeVisible();

    await voorbeeld.getByRole("button", { name: "Annuleren" }).click();
    await page.goto("/overzicht");
    await expect(page.getByTestId("verhuis-onzeker")).toHaveCount(0);

    await page.goto("/planning");
    await page
      .getByRole("button", { name: /Wanden en plafonds stucen/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Loopt uit" }).click();
    await page.getByLabel("Hoeveel werkdagen later?").fill("8");
    await page.getByRole("button", { name: "Bekijk gevolgen" }).click();
    await page.getByTestId("impactvoorbeeld").getByRole("button", { name: "Toepassen" }).click();
    await expect(page.getByText("Planning bijgewerkt")).toBeVisible();

    await page.goto("/overzicht");
    await expect(page.getByTestId("verhuis-onzeker")).toBeVisible();
  });

  test("de assistent doet een voorstel zonder iets te wijzigen", async ({ page }) => {
    await page.goto("/overzicht");
    const verhuisVoor = await page.getByTestId("verhuisdatum").textContent();
    await page.goto("/assistent");
    await page.getByRole("button", { name: /tegelzetter/ }).click();
    const voorstel = page.getByTestId("ai-voorstel");
    await expect(voorstel).toContainText("Badkamer betegelen schuift 5 werkdagen op");
    await voorstel.getByRole("button", { name: "Afwijzen" }).click();
    await expect(voorstel).toContainText("Er is niets gewijzigd");
    await page.goto("/overzicht");
    await expect(page.getByTestId("verhuisdatum")).toHaveText(verhuisVoor!);
  });

  test("'Waarom?' toont de keten naar de verhuizing", async ({ page }) => {
    await page.goto("/overzicht");
    await page.getByRole("button", { name: "Waarom deze datum?" }).click();
    await expect(page.getByTestId("verhuisketen").getByRole("listitem").first()).toBeVisible();
  });
});

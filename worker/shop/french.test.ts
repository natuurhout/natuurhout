// The French site (src/lib/i18n): nothing in the menu or the notices is left in Dutch, and every French address has a page.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { FR } from "../../src/lib/i18n/fr.ts";
import { FR_ROUTES } from "../../src/lib/i18n/routes.ts";
import { pageLinks, productMenu } from "../../src/lib/navigation.ts";
import { HOLIDAY_NOTICE, openingStatus } from "../../src/lib/opening-hours.ts";

test("menu and holiday strip are translated", () => {
  const texts = [
    ...productMenu.flatMap((g) => [g.title, g.menuTitle ?? g.title, ...g.links.map((l) => l.label)]),
    ...pageLinks.map((l) => l.label),
    HOLIDAY_NOTICE.title,
    HOLIDAY_NOTICE.short,
  ];
  assert.deepEqual(texts.filter((text) => !(text in FR)), []);
});

test("every French address has a page", () => {
  for (const path of Object.values(FR_ROUTES)) {
    assert.match(path, /^\/fr\/(.+\/)?$/);
    assert.ok(existsSync(`src/app${path}page.tsx`), path);
  }
});

test("opening status in both languages", () => {
  const open = new Date("2026-12-22T10:00:00+01:00");
  assert.equal(openingStatus(open).text, "Nu open tot 18:00");
  assert.equal(openingStatus(open, "fr").text, "Ouvert jusqu’à 18:00");
  const christmas = new Date("2026-12-24T13:00:00+01:00");
  assert.equal(openingStatus(christmas).text, "Gesloten · maandag 28 december open om 09:00");
  assert.equal(openingStatus(christmas, "fr").text, "Fermé · ouvre lundi 28 décembre à 09:00");
});

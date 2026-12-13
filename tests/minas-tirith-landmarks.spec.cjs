const { test, expect } = require('@playwright/test');

test('Minas Tirith Landmarks toggles city markers individually and with All', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/maps/minas_tirith/minas_tirith.html');
  await page.getByRole('tab', { name: 'Landmarks', exact: true }).click();

  const pane = page.locator('#landmarks');
  const markers = page.locator('.minas-landmark-marker');
  for (const [label, count] of [['City Levels', 1], ['Gates & Walls', 3], ['Notable Places', 8]]) {
    const checkbox = pane.getByRole('checkbox', { name: label });
    await checkbox.check();
    await expect(markers).toHaveCount(count);
    await checkbox.uncheck();
    await expect(markers).toHaveCount(0);
  }

  const all = pane.getByRole('checkbox', { name: 'All', exact: true });
  await all.check();
  await expect(pane.locator('input.landmarkCheckbox:checked')).toHaveCount(3);
  await expect(markers).toHaveCount(12);
  const levelMarker = markers.filter({ has: page.locator('.minas-landmark-marker__number') });
  await expect(levelMarker).toHaveCount(1);
  await expect(levelMarker).toHaveText('7');
  await expect(levelMarker).toHaveAttribute('title', 'Level 7 · The Citadel');
  const onMap = await markers.evaluateAll((elements) => elements.every((element) => {
    const point = element.getBoundingClientRect();
    const plan = document.querySelector('.atlas-physical-map__surface--minas-tirith').getBoundingClientRect();
    const x = point.left + point.width / 2;
    const y = point.top + point.height / 2;
    return x > plan.left && x < plan.right && y > plan.top && y < plan.bottom;
  }));
  expect(onMap).toBe(true);

  await pane.locator('.sidebar-close').click();
  for (const title of ['Great Gate', 'Rath Dínen', 'House of the Kings', 'House of the Stewards', 'Old Guesthouse']) {
    await page.getByTitle(title, { exact: true }).click();
    await expect(page.locator('.leaflet-popup .lore-popup__title')).toHaveText(title);
    await page.locator('.leaflet-popup-close-button').click();
    await expect(page.locator('.leaflet-popup')).toHaveCount(0);
  }
  await page.getByRole('tab', { name: 'Landmarks', exact: true }).click();
  await all.uncheck();
  await expect(pane.locator('input.landmarkCheckbox:checked')).toHaveCount(0);
  await expect(markers).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Minas Tirith landmarks use the shared parchment popup and link to their entries', async ({ page }) => {
  const sources = {
    'Level 7 · The Citadel': 'https://tolkiengateway.net/wiki/Citadel_of_Gondor',
    'Great Gate': 'https://tolkiengateway.net/wiki/Great_Gate_of_Minas_Tirith',
    'Othram · City Wall': 'https://tolkiengateway.net/wiki/City_Wall',
    'The Closed Door': 'https://thainsbook.minastirith.cz/otherbuildings.html#Fen_Hollen',
    'White Tower': 'https://tolkiengateway.net/wiki/Tower_of_Ecthelion',
    'Court of the Fountain': 'https://tolkiengateway.net/wiki/Court_of_the_Fountain_(Minas_Tirith)',
    'Houses of Healing': 'https://thainsbook.minastirith.cz/pubbldg.html#Houses%20of%20Healing',
    'The Hallows': 'https://tolkiengateway.net/wiki/Hallows',
    'Rath Dínen': 'https://tolkiengateway.net/wiki/Rath_D%C3%ADnen',
    'House of the Kings': 'https://tolkiengateway.net/wiki/House_of_the_Kings',
    'House of the Stewards': 'https://tolkiengateway.net/wiki/House_of_the_Stewards',
    'Old Guesthouse': 'https://tolkiengateway.net/wiki/Old_Guesthouse',
  };
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    document.addEventListener('atlas:mapready', ({ detail }) => { window.testAtlasMap = detail.map; });
  });

  const openMarkerPopup = (title) => page.evaluate((name) => {
    window.testAtlasMap.eachLayer((layer) => {
      if (layer instanceof L.Marker && layer.options.title === name) layer.openPopup();
    });
  }, title);
  const wrapper = page.locator('.leaflet-popup-content-wrapper');
  const readPaper = (element) => {
    const { backgroundImage, backgroundSize, backgroundRepeat, maskImage } = getComputedStyle(element);
    return { backgroundImage, backgroundSize, backgroundRepeat, maskImage };
  };

  await page.goto('/maps/numenor/numenor.html');
  await page.evaluate(async () => {
    const { createSettlementPopup } = await import('/maps/shared/functions.js');
    L.popup({ className: 'lore-popup-shell' }).setLatLng(window.testAtlasMap.getCenter())
      .setContent(createSettlementPopup('Test entry', 'An atlas entry.', 'https://tolkiengateway.net/wiki/N%C3%BAmenor'))
      .openOn(window.testAtlasMap);
  });
  const sharedPaper = await wrapper.evaluate(readPaper);
  expect(sharedPaper.backgroundImage).toContain('/assets/map_parchment.png');

  await page.goto('/maps/minas_tirith/minas_tirith.html#landmarks');
  const pane = page.locator('#landmarks');
  await pane.getByRole('checkbox', { name: 'All', exact: true }).check();
  await pane.locator('.sidebar-close').click();
  const popup = page.locator('.lore-popup--settlement');
  for (const [title, url] of Object.entries(sources)) {
    await openMarkerPopup(title);
    await expect(popup.locator('.lore-popup__title')).toHaveText(title);
    await expect(popup.locator('.lore-popup__notes-text')).not.toBeEmpty();
    const link = popup.getByRole('link', { name: 'Read the full entry' });
    await expect(link).toHaveAttribute('href', url);
    await expect(link).toHaveAttribute('target', '_blank');
    expect(await wrapper.evaluate(readPaper)).toEqual(sharedPaper);
    await page.locator('.leaflet-popup-close-button').click();
    await expect(popup).toHaveCount(0);
  }
});

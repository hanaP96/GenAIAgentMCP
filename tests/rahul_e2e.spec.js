const { test, expect } = require('@playwright/test');

// increase timeout for this test file to allow longer navigation/wait periods
test.setTimeout(60000);

test('login, add iPhone X to cart and checkout', async ({ page }) => {
  await page.goto('https://rahulshettyacademy.com/loginpagePractise/');
  await page.setViewportSize({ width: 1920, height: 1080 });

  // sign in
  await page.fill('#username', 'rahulshettyacademy');
  await page.fill('#password', 'Learning@830$3mK2');
  await page.check('input[type="checkbox"]');
  await page.check('input[value="user"]');
  await page.click('#signInBtn', { force: true });
  
  // dismiss the modal that appears asking "You will be limited to only fewer functionalities"
  await page.click('button:has-text("Okay")', { timeout: 10000 });
  
  // wait for shop page to load
  await page.waitForURL('**/shop', { timeout: 30000 });
  await page.waitForSelector('.card', { timeout: 30000 });

  // find and add the iPhone X product to cart (case-insensitive)
  const cards = page.locator('.card');
  const count = await cards.count();
  let added = false;
  for (let i = 0; i < count; i++) {
    const text = (await cards.nth(i).innerText()).toLowerCase();
    if (text.includes('iphone x') || text.includes('iphone')) {
      const addBtn = cards.nth(i).locator('button:has-text("Add")');
      if (await addBtn.count() > 0) {
        await addBtn.click();
        added = true;
        break;
      }
    }
  }

  if (!added) {
    throw new Error('iPhone X product not found in product list');
  }

  // go to cart/checkout
  await page.click('a:has-text("Cart")');
  await page.waitForURL('**/cart', { timeout: 10000 });

  // confirm product is in cart (case-insensitive)
  const cartRow = page.locator('tr').filter({ hasText: /iphone x/i });
  await expect(cartRow).toBeVisible({ timeout: 10000 });

  // proceed to checkout if available and re-verify
  const checkoutBtn = page.locator('text=Checkout');
  if (await checkoutBtn.count() > 0) {
    await checkoutBtn.first().click();
    const checkoutCartRow = page.locator('tr').filter({ hasText: /iphone x/i });
    await expect(checkoutCartRow).toBeVisible({ timeout: 10000 });
  }
});

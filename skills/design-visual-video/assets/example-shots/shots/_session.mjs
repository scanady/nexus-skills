// Sign in once, unrecorded. capture.mjs saves the session to clips/state.json and every shot starts signed in.
// Delete this file when the product needs no sign-in. Keep the credentials in the job's .env and read them with env(): never type them here.
export async function run({ page, goto, env }) {
  await goto("/login");
  await page.fill("#email", env("DEMO_USER"));
  await page.fill("#password", env("DEMO_PASSWORD"));
  await Promise.all([page.waitForURL(u => !/login/.test(u.pathname)), page.click('button[type="submit"]')]);
}

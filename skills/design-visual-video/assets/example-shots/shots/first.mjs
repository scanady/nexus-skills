// One shot: one task the viewer does in the product, start to finish, in 6 to 12 seconds of screen time.
// Drive the page only through `act` (scripts/lib/capture.mjs): each call is logged, and the camera, the cursor,
// and the timing are built from that log. Targets are Playwright locators or selectors, taken from discovery.
export async function run(act) {
  const { page } = act;
  await act.goto("/dashboard");
  await act.wide({ hold: 1 });                                            // orient: the whole page
  await act.click(page.getByRole("button", { name: "New item" }));        // the camera goes to what is clicked
  await act.type(page.getByLabel("Name"), "Quarterly review");            // and stays close while you type
  await act.click(page.getByRole("button", { name: "Create" }), { hold: 1.5 });
  await act.look(page.getByText("Quarterly review").first(), { hold: 2 }); // end on the result
}

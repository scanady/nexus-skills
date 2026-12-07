**1. Not logged in**

Credentials file missing:

> No shipit credentials found in ~/.shipit/credentials. Run `shipit login` to sign in, then run `shipit deploy` again.

Token expired:

> Your shipit login expired on {expiry_date} (logins last 30 days). Run `shipit login` to sign in again, then run `shipit deploy` again.

**2. Build folder missing**

When `outputDir` is set in shipit.json:

> Build folder {output_dir} not found. shipit.json sets `outputDir` to this path. Build your app first, or change `outputDir` to the folder your build creates.

When the default is used:

> Build folder dist not found. shipit deploys `dist` when shipit.json sets no `outputDir`. Build your app first, or set `outputDir` in shipit.json to the folder your build creates.

**3. Bundle too large**

> Upload is {bundle_size}, over the {plan_limit} limit of the {plan} plan. Largest files: {file_1} ({size_1}), {file_2} ({size_2}), {file_3} ({size_3}). Remove files the app does not need from the build folder, then deploy again.

**4. Region unavailable**

> Region "{region}" in shipit.json is not available. Set `region` to one of: us-east, us-west, eu-central, ap-south.

**5. Deploy timed out**

> Deploy {deploy_id} timed out: /healthz did not return 200 within 120 seconds (last status: {last_status}). Your previous version is still live. Run `shipit logs {deploy_id}` to see your app's output.

If nothing answered, show "no response" as {last_status}.

Assumptions to confirm:

- `shipit login` is not named in errors.md. I assumed it is the sign-in command.
- Message 2 assumes users build the app themselves before `shipit deploy`.

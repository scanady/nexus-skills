# shipit CLI: error messages to rewrite

`shipit deploy` pushes a built app to our hosting. Support tickets say these errors leave people stuck.
Each entry: when it fires, what we know at that moment, current message.

## 1. Not logged in
- Fires when: no token in `~/.shipit/credentials`, or the token expired (tokens last 30 days).
- We know: whether the file is missing or the token expired, and the expiry date.
- Current: `Error: Unauthorized (401)`

## 2. Build folder missing
- Fires when: the folder set by `outputDir` in `shipit.json` does not exist. Default is `dist`.
- We know: the configured path, and whether `shipit.json` set it or the default was used.
- Current: `Error: ENOENT: no such file or directory`

## 3. Bundle too large
- Fires when: the upload is over the plan limit. Free plan: 50 MB. Pro: 500 MB.
- We know: the bundle size, the plan, the plan limit, and the three largest files.
- Current: `Oops! Something went wrong while uploading your app. Please try again later.`

## 4. Region unavailable
- Fires when: the `region` in `shipit.json` is not one we serve. Valid: `us-east`, `us-west`, `eu-central`, `ap-south`.
- We know: the value the user wrote.
- Current: `Invalid configuration.`

## 5. Deploy timed out
- Fires when: the health check at `/healthz` does not return 200 within 120 seconds of start. The previous version stays live.
- We know: the last HTTP status from `/healthz` (or that nothing answered), the deploy ID, and that `shipit logs <deploy-id>` shows the app's output.
- Current: `Deployment failed. Contact support.`

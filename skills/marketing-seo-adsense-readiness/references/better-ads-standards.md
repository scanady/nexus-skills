# Better Ads Standards Reference

Google Publisher Policies require Google-served ads to sit on screens that conform to the Better Ads Standards from the Coalition for Better Ads. The Coalition says its research drew on more than 150,000 consumers. Verified against betterads.org in December 2026; the Coalition can revise the list, so re-check `https://www.betterads.org/standards/` before you cite it. This file covers the desktop and mobile web standards, the ones that apply to a site; the Coalition also publishes short-form video and mobile app standards.

## Desktop web experiences to avoid

| Experience | What it is |
|---|---|
| Pop-up ads | Ads that block the main content, usually after load; the user must dismiss them |
| Auto-playing video ads with sound | Video ad that plays with sound on without a user action |
| Prestitial ads with countdown | Full-page ad before content, with a countdown before the user can dismiss |
| Large sticky ads | Fixed-position ads that take up too much of the screen |
| Ad density higher than 50% | Ads fill more than half of the main content's vertical height |
| Ad density higher than 30% with a sticky video ad | Combination of a dense page and a sticky video ad |

## Mobile web experiences to avoid

| Experience | What it is |
|---|---|
| Pop-up ads | Same as desktop |
| Prestitial ads | Full-page ad before content, with or without countdown |
| Ad density higher than 30% | Ads fill more than 30% of the content's vertical height |
| Flashing animated ads | Rapidly flashing or strobing animation |
| Auto-playing video ads with sound | Same as desktop |
| Postitial ads with countdown | Full-page ad after the user acts, with a countdown before continuing |
| Full-screen scrollover ads | Ads that cover the screen as the user scrolls |
| Large sticky ads | Sticky ads taking up too much of the screen |
| Sticky, pop-out video ads | Video that turns sticky or pops out of its inline position |
| Sticky video ad with a large inline ad | Persistent sticky video plus a large inline ad |

The Coalition's own pages define the thresholds and any exemptions (for example for consent or age-verification notices). Read them before you flag a borderline case.

## Compliance checklist

- [ ] No pop-up or on-load modal ads
- [ ] No prestitial or postitial full-page ads
- [ ] No video ad that autoplays with sound
- [ ] Ad density within the limits above, measured on the main content area
- [ ] No flashing or strobing ad animation on mobile
- [ ] No full-screen scrollover ads on mobile
- [ ] Sticky ads and sticky video follow the Coalition's size and combination rules

## Testing

- Google's Ad Experience Report (Search Console property required) lists failing experiences and supports a re-review request. Availability and the Chrome ad-filtering behavior tied to it can change; check the current Google help page before you advise on it.
- Manual: load desktop and mobile layouts, walk every ad placement, measure sticky heights and ad density, and check video behavior and load-time pop-ups.

## Code patterns to look for

```javascript
// Violation: ad modal on page load, or a timed ad pop-up
window.onload = () => showAdModal();
setTimeout(showAdPopup, 5000);
```

```html
<!-- Violation: autoplay with sound.  Allowed pattern: autoplay muted. -->
<video autoplay></video>
<video autoplay muted></video>
```

```css
/* Check sticky ad size against the Coalition's definition of "large" */
.sticky-ad { position: fixed; bottom: 0; height: 90px; }
```

## Remediation

- **Pop-ups:** remove on-load ad pop-ups; use in-content placements.
- **Prestitial and postitial ads:** remove them, or serve in-content units.
- **Video ads:** add `muted` or remove `autoplay`; let the user start playback.
- **High ad density:** remove ad units, add content between ads, reduce sizes.
- **Large sticky ads:** reduce height or move the unit into the content flow.

## Resources

- [Coalition for Better Ads](https://www.betterads.org/)
- [Better Ads Standards](https://www.betterads.org/standards/)
- [Ad Experience Report](https://www.google.com/webmasters/tools/ad-experience-unverified)

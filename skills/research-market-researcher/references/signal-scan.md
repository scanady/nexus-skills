# Signal Scan

Load when the user asks to classify, rate, or monitor competitive, technology, or market signals ("threat assessment", "which of these signals needs a response", "weekly intelligence report"). A signal scan produces rated intelligence. It does not size a market or compare a full competitor set.

## Method

1. **Receive.** Pin down the subject, the decision the scan informs, and the time horizon. If the user names their products or segments, use them to judge overlap; otherwise ask for them.
2. **Gather.** Use the signals the user supplied, prior context, and web research where available. Date every signal.
3. **Classify.** Give each signal a type, urgency, and tier (below).
4. **Rate.** Assign Impact, Confidence, and (for competitor signals) Threat, each 1-5.
5. **Deliver.** Use the product that fits: alert, brief, or report.
6. **Monitor.** State what would change the rating and what to watch next.

Label each signal as fact, inference, or speculation. Never present inference as confirmed.

## Rating scales

| Score | Impact (effect on the user's position) | Confidence (strength of evidence) | Threat (overlap with the user's offer) |
|-------|-----------------------------------------|------------------------------------|-----------------------------------------|
| 1 | Negligible | Rumor or single unverified source | No overlap |
| 2 | Minor, absorbed in normal work | Single credible source | Adjacent offer |
| 3 | Notable, needs a planned response | Several independent sources | Overlaps one segment or feature |
| 4 | Major, changes a plan | Primary source plus corroboration | Overlaps the core offer |
| 5 | Changes strategy or revenue | Confirmed by the actor itself or by data | Direct, same buyer, same job |

## Tiers and urgency

| Tier | Signals | Typical urgency |
|------|---------|-----------------|
| 1: Immediate revenue impact | Competitor pricing or positioning change, new entrant in the user's category, customer demand signals, platform policy changes | Hours to a day |
| 2: Strategic positioning | Technology release that enables or threatens the offer, regulatory development, partnership opportunity, market-size update | Within a week |
| 3: Horizon | Emerging capability, adjacent market, technology convergence | Monthly review |

| Signal type | Action | Urgency |
|-------------|--------|---------|
| Direct competitor launch | Brief the decision owner and assess response | Hours |
| Major technology release | Assess product impact | 24 hours |
| Market trend shift | Add to the weekly report | Weekly |
| Horizon opportunity | Add to the monthly review | Monthly |

Do not mix tiers without labelling the urgency of each item.

## Competitor assessment (per competitor)

- **Product:** what they offer, price, differentiation.
- **Position:** segment, messaging, target customer.
- **Momentum:** growth signals, funding, hiring.
- **Threat (1-5)** with the evidence behind the score.
- **Response:** the recommended move.

For a verified single-competitor dossier with metrics and predictions, use `research-market-competitor-intel`.

## Products

### Alert

```markdown
## ALERT — [Signal type] — [Date]
**What happened:** [Fact with source and date]
**Assessment:** Impact [1-5] | Confidence [1-5] | Threat [1-5, if a competitor] — [one-line reason for each score]
**Recommended action:** [Specific next step and owner]
```

### Daily brief

```markdown
## Daily Intelligence Brief — [Date]
1. [Signal] — Source: [source, date] | Tier: [1-3] | Impact: [1-5] | Confidence: [1-5]
2. ...
**Recommended action:** [One clear action]
**Risk / opportunity flag:** [Flag, or "None"]
```

### Weekly report

```markdown
## Weekly Intelligence Report — [Week]
### Competitive landscape changes
- [Change] — Impact [1-5] | Confidence [1-5] | Threat [1-5]
### Technology shifts
- [Shift] — Product impact: [description] | Confidence [1-5]
### Market opportunities
- [Opportunity] — Size: [estimate, labelled as an estimate] | Confidence [1-5]
### Recommended actions
1. [Action] — Rationale: [why] — Revisit if: [trigger]
```

Every assessment carries a rating. Every recommendation cites the signal behind it.

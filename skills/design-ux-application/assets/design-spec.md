# App design: [product]

## 1. Frame and fit

- **Users and frequency:** [each kind of user, and how often they use it]
- **Top jobs:** [three, in the user's words]
- **Shape of the work:** [queue / records / document / operation / configuration]
- **Cost of a mistake:** [low / shared / high]
- **Who else:** [one person / team with roles / approvers / agents]
- **Not in scope:** [what this design leaves out, and why]

## 2. The work

| Thing | Means | States | Not to be called |
|---|---|---|---|
| | | | |

Verbs: [what create, archive, delete, remove, and close each mean here].

**Process.** For each thing that moves toward a result:

| Thing | Outcome | Stages | Who does each step: user, system, helper, or staff | Why a person is needed |
|---|---|---|---|---|
| | | | | |

**Paths.** For each main outcome, the path through the views, so no view is a dead end:

| Outcome | Starts at | Each view, and what it hands over to | Ends at | Steps that must keep their order, and why |
|---|---|---|---|---|
| | | | | |

## 3. The design

The part no standard supplies. For each main view:

### [View name]

- **The question it answers:** [one question]
- **Structures considered:**

| Option | How it works | Good for | Costs |
|---|---|---|---|
| A | | | |
| B | | | |

- **Chosen:** [which, and why it fits these users]
- **Ideas beyond the standard:** [anything this design does that the guides do not suggest]

## 4. Core views

Repeat for each view.

### [View name]

- **Built for:** [phone first / glance and decide / desk]
- **Header:** [title, tabs or views, the one primary action]
- **Sections:** [three at most]
- **For a record in progress:** [outcome, stages, next step, waiting on, blockers]
- **A record opens as:** [panel beside the list / disclosure under the row / page with next and previous]

| State | Shows |
|---|---|
| First use | |
| Loading | |
| No results | |
| Error | |
| No access | |
| Too much | |
| Finished | |

## 5. Structure and actions

**Page map**

Every page, as a tree, three levels at most. Mark who sees each, and how it opens. The tree below shows the format only: every name and address in square brackets is a placeholder. Name each place for this product, in its users' words.

```
[Product]
├── [Home]                    /                    [roles]
├── [Main list]               /[things]            [roles]
│   └── [Record]              /[things]/:id        page, or panel beside the list
│       └── [Tab]             /[things]/:id/[tab]
└── Settings                  /settings            [roles]
    └── [Area]                /settings/[area]
```

**Navigation and addresses**

| Item | Address | Who sees it | Tab title |
|---|---|---|---|
| | | | |

**Actions.** Every action that changes something, once. Command and Key follow the fit: leave both columns out for a product with a handful of screens or one nobody works in all day.

| Action | Control and where | Command | Key | Risk rung | Safety |
|---|---|---|---|---|---|
| | | | | 1 to 5 | undo / review step / typed confirmation |

## 6. Defaults

Every Default in the checks is taken unless listed here.

| Check | Departure | Reason |
|---|---|---|
| | | |

The product's own answers:

| Decision | Choice |
|---|---|
| Product name, as written | |
| Each role lands on | |
| Roles | |
| Pages that open without signing in, and whether search may index each | |
| How private pages are kept out of search | |
| Capitalization | Title Case for navigation labels, sentence case for everything else |
| Date format, in a field and in a sentence | |
| Saving model for each surface | |
| Source of the visual system | [the project's design system / one is needed] |

## 7. Left out, and open questions

- [Item, and why]

## 8. Validation

- **Checks run:** [groups, with how: probe, use, tool]
- **Musts that fail or are open:** [ID, what, plan]
- **Screen review:** [widths, themes, roles, and states seen]
- **Worth automating in this project:** [which checks, and how]

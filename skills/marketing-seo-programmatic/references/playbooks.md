# Playbooks: which page set fits which data

Pick the playbook from the query pattern and the data, not from what is easy to template. Each row names what must be true for a page to deserve an index slot. A set that cannot fill the "unique per page" column fails Assess, whatever the template looks like.

## Selection matrix

| Playbook | Query pattern it serves | Data needed per page | What makes the page unique | Main risk | Default verdict |
|---|---|---|---|---|---|
| Entity or database detail page (recipe, cocktail, species, person, product, tool) | the entity's name, plus attribute searches ("[name] ingredients", "[name] substitute") | identity fields, 4+ attributes, per-entity prose, source for each fact | the entity's own facts, relations, and judgment (how it differs from siblings) | thin pages from sparse rows; near-duplicate entities; templated prose | go with conditions |
| Directory or category (hub) page | "[category]", "best [category]", "[category] list" | the member entities, a sort rule, a short editorial intro | a curated, ordered, filterable list with real intro copy; not a link dump | hub with no text, or hubs for every filter combination | go (needed anyway) |
| Location page | "[service] in [city]" | a real presence there: staff, jobs, prices, local data, reviews | local facts that exist only for that place | near-identical city-swap pages (doorway abuse) | no-go unless each place has its own data |
| Integration page | "[product] [tool] integration" | the working integration: steps, limits, screenshots, support status | the actual setup and the use cases that integration enables | pages for integrations that do not exist or are not built | go for built integrations only |
| Comparison page (A vs B) | "[A] vs [B]", "[A] alternatives" | a feature, price, and fit matrix; tested differences; a verdict | a defined point of view with evidence, not a spec echo | N-by-N explosion of pairs nobody searches | go with conditions, limit to demanded pairs |
| Template or example page | "[type] template", "[type] example" | a usable file or filled example, plus guidance on adapting it | the artifact itself, with variants that differ in substance | the same template under 50 names | go with conditions |
| Glossary or term page | "what is [term]", "[term] meaning" | definition, worked example, related terms, who uses it | an answer that goes past the first-result definition | one-line definitions; copy of a public dictionary | go with conditions |
| Calculator or tool page | "[thing] calculator", "[unit] converter" | a working tool with correct logic and inputs | the function; the result is the page | fake tool, hidden ads, wrong results (misleading functionality) | go if the tool works |
| Data or statistics page | "[topic] statistics", "[place] data" | a dataset with source, date, method, and a chart | the data itself and your analysis of it | stale or unsourced numbers; republished third-party data | go if the data is yours or analyzed |

Verdicts are starting positions. Assess (`go-no-go.md`) decides on the owner's real data.

## How to choose

1. State the page type in one sentence: "One page per [entity], answering [query pattern], carrying [data]."
2. Find the row above. Does the dataset supply the "data needed" column for most rows, not a few? If not, the set is not ready; say what is missing.
3. Check the "unique per page" cell against two sample rows. Read both pages as a visitor. Would one visitor need both pages? If the pages only differ by a name, stop.
4. Check intent. Does searching the pattern show pages like the one you would build, or answers of another kind (a map, a tool, a single guide)? Inspect the live results; tag the finding `verified`.
5. Choose a hub shape (directory page) before the leaf pages. Leaf pages without a hub become orphans.

## Notes per playbook

### Entity or database detail pages
The strongest fit for a database or recipe site, and the one most at risk. The page earns its slot when it holds facts and judgment a visitor cannot get from the first results. A row with a name and two attributes does not. Spec: `template-spec.md`. Data tests: `data-defensibility.md`. Per-row gates: `quality-gates.md`.

### Directory and category pages
Build these first. They give every leaf a parent, carry the broad queries, and can hold the editorial intro that leaf pages lack. Give each hub real copy (what the category is, how to choose, what is notable) and a stable sort rule. Do not make a hub for every attribute combination; filter pages follow the rules in `indexation-rollout.md`.

### Location pages
Default to no. A city name swapped into one body is the doorway pattern Google describes: pages "created to rank for specific, similar search queries", including "multiple domain names or pages targeted at specific regions or cities that funnel users to one page" (https://developers.google.com/search/docs/essentials/spam-policies#doorway-abuse, verified 2026-12). Build a place page only when you have a presence there and data unique to it: a branch with staff and hours, local prices, regional regulations, local inventory. One page for the service plus a real list of places you serve is the honest alternative.

### Integration pages
Build one per integration that works today. Each page shows the connection steps, what data moves, limits, and a use case. Pages for planned or unbuilt integrations promise something the product cannot do; leave them out. Query demand per integration comes from `marketing-seo-keyword-strategy`.

### Comparison pages
Limit the set to pairs and alternatives people search for. State the criteria, test claims where you can, and give a verdict with a reason. A symmetric "A vs B" and "B vs A" pair is one page with one canonical URL.

### Templates and examples
Each page must ship a usable artifact. Variants earn separate pages only when they differ in substance (a lease for a different jurisdiction, a different structure), not in the title.

### Glossary pages
Group very short terms into a parent topic page. Give each standalone term a definition, a worked example, common confusions, and links to related terms. Copying a public dictionary entry is scraping without added value.

### Calculators and tools
Google lists a site that "claims to provide certain functionality ... but intentionally leads users to deceptive ads rather than providing the claimed services" as misleading functionality (https://developers.google.com/search/docs/essentials/spam-policies#misleading-functionality, verified 2026-12). A calculator page needs a calculator that works, with the explanation after the result.

### Data and statistics pages
Show source, collection date, method, and update rule on every page. A chart of public data with a caption is not analysis. For sourcing and licensing, see `data-defensibility.md`.

## Sets that fail by default

- Keyword-swap pages: one body with `[keyword]` or `[city]` replaced. No data differs, so no page is unique.
- Pages created per query variant ("best X for Y" for every Y) with the same list underneath. Consolidate to one page.
- Entity pages scraped or syndicated from another site with no added fact, relation, or judgment.
- Pages for entities the site cannot describe beyond a name: hold them until the data exists.

Re-check Google's spam policy pages when you write the report; policy text changes.

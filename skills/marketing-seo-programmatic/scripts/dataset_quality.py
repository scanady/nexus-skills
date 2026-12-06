#!/usr/bin/env python3
"""Gate every row of a dataset before it becomes a page: publish, hold, or suppress.

Usage:
    python3 dataset_quality.py data.csv --required name,spirit,ingredients \\
        --optional glass,garnish,origin --prose-field description
    python3 dataset_quality.py data.csv --required name --min-prose-words 60 --json
    python3 dataset_quality.py --demo

The gates are the owner's, not Google's rules. Defaults are named constants below;
every one has a flag. A row is published only if it clears every gate.

Verdicts (the worst reason wins):
  suppress  no identity (the first key field is empty), or an exact copy of an earlier row
  hold      missing a required field, too few optional fields, prose missing or too short,
            prose identical to another row's, prose that is one template across rows,
            key that collides with an earlier row, near-duplicate of an earlier row

Methods:
  missing       blank, or a placeholder such as n/a, tbd, none, unknown (PLACEHOLDERS).
  key           the key fields (default: the first required field, the entity's name),
                folded to lowercase ASCII letters and digits. An empty first key field
                means no identity. Same folded key: if the required fields also match, the
                later row is an exact duplicate (suppress); otherwise it collides (hold).
                Pass the fields your URL pattern uses, e.g. --key-fields name,spirit.
  near-duplicate  each row becomes a set of field-tagged words ("ingredients:gin") over the
                required, optional, and prose fields; two rows are near-duplicates when the
                Jaccard similarity of their sets reaches NEAR_DUP_SIMILARITY. Found with a
                prefix-filter join (exact, not sampled; thousands of rows run in seconds).
                The first row of a group is the proposed keeper and keeps its own verdict;
                later rows are held.
  identical prose  prose equal after lowercasing and dropping punctuation. All rows in the
                group are held: the text belongs to no one entity.
  templated prose  each row's own field values are replaced by a marker, digits are masked,
                then 3-word shingles of the remaining text are compared by Jaccard similarity
                (TEMPLATE_SIMILARITY). Rows that match are the same sentence with different
                nouns swapped in. Rows already in a duplicate or near-duplicate group are
                skipped; their problem is already named.

Row numbers match a spreadsheet: the header is row 1. Exit 0 on a report, 2 on bad
input. Stdlib only, no network.
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import math
import re
import sys
import unicodedata
from collections import Counter, defaultdict

# Owner's gate: a page needs at least this many words of prose that belong to this row.
# About three specific sentences. Not a Google threshold; Google states it has no preferred word count.
DEFAULT_MIN_PROSE_WORDS = 40
# Owner's gate: optional facts a row must carry so the page differs from its siblings
# by more than its name. Capped at the number of optional fields you declare.
DEFAULT_MIN_OPTIONAL = 2
# Field-tagged word overlap at which two rows count as near-duplicates. High on purpose:
# it flags rows that differ by a word or two, not rows that share a category.
NEAR_DUP_SIMILARITY = 0.85
# Shingle overlap at which two prose fields count as one template.
TEMPLATE_SIMILARITY = 0.80
# Skeletons shorter than this (after masking) are too short to judge as a template;
# the minimum-words gate already catches them.
TEMPLATE_MIN_WORDS = 6
# Field values shorter than this are not masked out of prose (avoids masking "a", "in").
MASK_MIN_CHARS = 3
PLACEHOLDERS = {"", "n/a", "na", "none", "null", "nil", "nan", "tbd", "tba", "unknown", "-", "--", "?", "todo", "missing"}

WORD_RE = re.compile(r"\w+(?:['’-]\w+)*", re.UNICODE)
SEVERITY = {"publish": 0, "hold": 1, "suppress": 2}

DEMO_CSV = """name,spirit,ingredients,method,glass,garnish,origin,serve,description
Old Fashioned,Whiskey,2 oz bourbon or rye; 1 sugar cube; 2 dashes Angostura bitters; splash of water,"Stir the sugar, bitters and water in the glass, add whiskey and a large ice cube, stir until cold.",Rocks,Orange peel,United States,On the rocks,"A short, spirit-forward drink built in the glass. Sugar and bitters are stirred with a splash of water, then whiskey and a large ice cube go in. The result is slow-sipping and lightly sweet, with the grain character of the whiskey left in front. Bourbon gives a rounder drink; rye a drier one."
Manhattan,Whiskey,2 oz rye; 1 oz sweet vermouth; 2 dashes Angostura bitters,Stir with ice until very cold and strain into a chilled glass.,Coupe,Cocktail cherry,United States,Up,"A stirred, spirit-forward drink of whiskey and sweet vermouth with aromatic bitters, served up and chilled. Rye is the traditional pick and gives a spicier edge, while bourbon makes it softer and sweeter. The vermouth matters as much as the whiskey, so use a fresh bottle that has been kept in the fridge."
Whiskey Sour,Whiskey,2 oz bourbon; 3/4 oz lemon juice; 3/4 oz sugar syrup; optional egg white,"Shake with ice, strain over fresh ice. Dry shake first if using egg white.",Rocks,Lemon wheel and cherry,United States,On the rocks,"A shaken balance of whiskey, fresh lemon juice and sugar syrup. A dry shake with egg white gives a silky foam and a softer edge, but the drink works without it. Adjust the syrup to the sweetness of your lemons; the drink should taste bright, not sugary."
Sazerac,Whiskey,2 oz rye; 1 sugar cube; 3 dashes Peychaud's bitters; absinthe rinse,TBD,Rocks,Lemon peel,United States,"Neat, no ice","A New Orleans classic served without ice in a chilled glass that has been rinsed with absinthe. Rye whiskey, a sugar cube and Peychaud's bitters are stirred over ice and strained in. The absinthe is a rinse and an aroma, not a measured ingredient, so discard the excess."
Boulevardier,Whiskey,,"Stir with ice until the glass frosts, strain over a large cube.",Rocks,Orange peel,France,On the rocks,"A cousin of the Negroni that swaps gin for whiskey, which makes it warmer and rounder. Equal parts or a whiskey-heavy ratio both work. Stir it with ice until the glass frosts, strain over a large cube, and use an orange peel to lift the bitter edge of the Campari."
Mint Julep,Whiskey,2 1/2 oz bourbon; 8 mint leaves; 1/2 oz sugar syrup; crushed ice,"Press the mint gently with the syrup, add bourbon and crushed ice, stir until the cup frosts.",Julep cup,Mint sprig,United States,Over crushed ice,"A tall drink of bourbon, sugar and fresh mint served over crushed ice in a chilled cup. The mint is pressed gently, not shredded, so the oils come through without bitterness. Pack the ice high and add a straw close to the mint so each sip carries its aroma."
Daiquiri,Rum,2 oz white rum; 1 oz lime juice; 3/4 oz sugar syrup,Shake hard with ice and double strain into a chilled glass.,Coupe,Lime wheel,Cuba,Up,"A short, shaken drink of white rum, fresh lime juice and sugar syrup, and a good test of balance. It should taste sharp, a little sweet and clean, with the rum clearly present. Skip bottled lime juice; the fresh juice is what gives the drink its clean finish."
Mojito,Rum,2 oz white rum; 1 oz lime juice; 2 tsp sugar; 8 mint leaves; soda water,"Muddle mint, sugar and lime lightly, add rum and crushed ice, top with soda, stir.",Highball,Mint sprig,Cuba,Long,"A long, refreshing drink of rum, lime, sugar, mint and soda water. Muddle the mint lightly with the sugar and lime, add rum and crushed ice, and top with soda. Stir from the bottom so the mint spreads through the glass instead of staying at the top."
Piña Colada,Rum,2 oz white rum; 3 oz pineapple juice; 1 oz cream of coconut,Blend with ice until smooth and pour into a chilled glass.,Hurricane,Pineapple wedge and cherry,Puerto Rico,Blended,"A creamy, frozen or blended drink of rum, pineapple juice and cream of coconut. It is associated with Puerto Rico, where it is the national drink. Use cream of coconut rather than coconut milk or the drink will taste thin and lose its sweetness."
Pina Colada,Rum,2 oz white rum; 3 oz pineapple juice; 1 oz cream of coconut,Blend with plenty of ice for a thick texture.,Hurricane,Pineapple wedge,Puerto Rico,Blended,"Rum blended with pineapple juice and coconut cream until smooth. It is a sweet, creamy drink that suits hot weather. Serve it with a pineapple wedge and a cherry. Blend with plenty of ice for a thick texture and pour it right away so it does not separate."
Dark and Stormy,Rum,2 oz dark rum; 4 oz ginger beer; 1/2 oz lime juice,"Pour ginger beer and lime over ice, float the rum on top.",Highball,Lime wedge,Bermuda,Long,"A highball of dark rum and spicy ginger beer with a squeeze of lime. The drink is traditionally made with a Bermudian dark rum, and the name is tied to Bermuda. Pour the rum over the ginger beer so it floats on top and shows the dark layer."
Gimlet,Gin,2 oz gin; 3/4 oz lime juice; 3/4 oz sugar syrup,Shake with ice and strain into a chilled coupe.,Coupe,Lime wheel,United Kingdom,Up,"A sharp, simple mix of gin and lime. Early versions used sweetened lime cordial; many modern bartenders use fresh lime juice and sugar syrup instead. Shake with ice and serve up in a chilled coupe. A slightly higher ratio of gin keeps it dry and crisp."
Gin Fizz,Gin,2 oz gin; 3/4 oz lemon juice; 1/2 oz sugar syrup; soda water,"Shake the first three with ice, strain into a glass over ice, top with soda.",Highball,Lemon wheel,United States,Long,"A shaken sour of gin, lemon juice and sugar, strained into a glass and topped with soda water. The soda lifts the aroma and lightens the body, so it drinks easier than a plain gin sour. Serve it right after pouring while the bubbles are still active."
Bee's Knees,Gin,2 oz gin; 3/4 oz lemon juice; 3/4 oz honey syrup,Shake with ice and double strain into a chilled coupe.,Coupe,Lemon twist,United States,Up,A gin sour sweetened with honey syrup instead of sugar. The honey softens the juniper and lemon and gives the drink a rounder body. Make the syrup with equal parts honey and warm water so it mixes cleanly into the cold shaker. Serve up in a coupe.
Bees Knees,gin,2 oz gin; 3/4 oz lemon juice; 3/4 oz honey syrup,Shake and strain into a cocktail glass.,Coupe,Lemon twist,United States,Up,"Gin, lemon and honey, shaken and strained into a cocktail glass. A classic from the early twentieth century with a gentle sweetness and a bright citrus finish. Use a lemon twist as the garnish and chill the glass first. The drink is quick to make and easy to adjust to taste."
Negroni,Gin,1 oz gin; 1 oz Campari; 1 oz sweet vermouth,Stir with ice and strain over a large cube.,Rocks,Orange peel,Italy,On the rocks,"An equal-parts drink of gin, Campari and sweet vermouth, stirred over ice and served on a large cube with an orange peel. It is bitter, sweet and herbal in equal measure. A good starting point for anyone learning to balance bitter liqueurs. Use fresh vermouth for the best flavor."
Classic Negroni,Gin,1 oz gin; 1 oz Campari; 1 oz sweet vermouth,Stir with ice and strain over a large cube.,Rocks,Orange peel,Italy,On the rocks,"An equal-parts drink of gin, Campari and sweet vermouth, stirred over ice and served on a large cube with an orange peel. It is bitter, sweet and herbal in equal measure. A good starting point for anyone learning to balance bitter liqueurs. Use fresh vermouth for the best flavour."
Negroni Cocktail,Gin,1 oz gin; 1 oz Campari; 1 oz sweet vermouth,Stir with ice and strain over a large cube.,Rocks,Orange peel,Italy,On the rocks,"A classic equal-parts drink of gin, Campari and sweet vermouth, stirred over ice and served on a large cube with an orange peel. It is bitter, sweet and herbal in equal measure. A good starting point for anyone learning to balance bitter liqueurs. Use fresh vermouth for the best flavor."
Martini,Gin,2 1/2 oz gin; 1/2 oz dry vermouth,Stir with plenty of ice for about thirty seconds and strain into a chilled glass.,Martini,Lemon twist or olive,United States,Up,"A stirred drink of gin and dry vermouth, served very cold in a stemmed glass. The ratio is a matter of taste: more vermouth makes it softer and more aromatic, less makes it sharper and drier. Stir with plenty of ice and garnish with a lemon twist or an olive."
Tom Collins,Gin,2 oz gin; 1 oz lemon juice; 3/4 oz sugar syrup; soda water,"Build over ice in a tall glass, top with soda, stir once.",Collins,Lemon wheel and cherry,United Kingdom,Long,"A tall gin sour lengthened with soda water and served over ice. It is simple, crisp and light in alcohol per sip, which makes it a good warm-weather drink. Build it in the glass or shake the sour first, then top with soda and stir once to avoid losing the bubbles."
Margarita,Tequila,2 oz tequila; 1 oz lime juice; 1 oz orange liqueur,Shake with ice and strain.,Coupe,Lime wheel and salt rim,Mexico,Up,"The Margarita is a refreshing tequila cocktail served in a coupe glass. It is easy to make at home and is loved by cocktail fans around the world. Whether you are hosting a party or relaxing after work, the Margarita is a great choice that everyone will enjoy. Try it today and impress your guests."
Paloma,Tequila,2 oz tequila; 1/2 oz lime juice; grapefruit soda,Build over ice and top with grapefruit soda.,Highball,Grapefruit wedge,Mexico,Long,"The Paloma is a refreshing tequila cocktail served in a highball glass. It is easy to make at home and is loved by cocktail fans around the world. Whether you are hosting a party or relaxing after work, the Paloma is a great choice that everyone will enjoy. Try it today and impress your guests."
Tequila Sunrise,Tequila,2 oz tequila; 4 oz orange juice; 1/2 oz grenadine,"Pour tequila and juice over ice, add grenadine so it sinks.",Highball,Orange slice,United States,Long,"The Tequila Sunrise is a refreshing tequila cocktail served in a highball glass. It is easy to make at home and is loved by cocktail fans around the world. Whether you are hosting a party or relaxing after work, the Tequila Sunrise is a great choice that everyone will enjoy. Try it today and impress your guests."
Oaxaca Old Fashioned,Tequila,1 1/2 oz reposado tequila; 1/2 oz mezcal; 1 tsp agave syrup; 2 dashes bitters,Stir with ice and strain over a large cube.,Rocks,Orange peel,Mexico,On the rocks,"A modern classic that swaps the whiskey for tequila and mezcal, with agave syrup in place of sugar. The mezcal adds a light smoke without taking over the drink. Stir over ice, strain over a large cube and express an orange peel across the top."
Moscow Mule,Vodka,2 oz vodka; 4 oz ginger beer; 1/2 oz lime juice,Build over ice in a copper mug.,Copper mug,Lime wedge,United States,Long,"A tall, fizzy highball built over ice with ginger beer and fresh lime juice. Spicy, bright and easy to drink, it is traditionally served in a copper mug and garnished with a lime wedge. Build it in the mug, stir gently, and serve right away so the ginger beer keeps its fizz."
London Mule,Gin,2 oz gin; 4 oz ginger beer; 1/2 oz lime juice,Build over ice in a copper mug.,Copper mug,Lime wedge,United Kingdom,Long,"A tall, fizzy highball built over ice with ginger beer and fresh lime juice. Spicy, bright and easy to drink, it is traditionally served in a copper mug and garnished with a lime wedge. Build it in the mug, stir gently, and serve right away so the ginger beer keeps its fizz."
Cosmopolitan,Vodka,1 1/2 oz citrus vodka; 1 oz orange liqueur; 1/2 oz lime juice; 1 oz cranberry juice,Shake with ice and strain.,Martini,Orange twist,United States,Up,"The Cosmopolitan is a refreshing vodka cocktail served in a martini glass. It is easy to make at home and is loved by cocktail fans around the world. Whether you are hosting a party or relaxing after work, the Cosmopolitan is a great choice that everyone will enjoy. Try it today and impress your guests."
Espresso Martini,Vodka,2 oz vodka; 1 oz coffee liqueur; 1 oz fresh espresso,Shake very hard with ice and double strain.,Coupe,Three coffee beans,United Kingdom,Up,"A shaken mix of vodka, coffee liqueur and freshly brewed espresso, served up with three coffee beans on the foam. Use hot, fresh espresso and shake hard so the crema turns into a thick foam. It is sweet, bitter and caffeinated, so it suits an after-dinner slot better than a nightcap."
Bloody Mary,Vodka,1 1/2 oz vodka; 3 oz tomato juice; lemon juice; hot sauce; Worcestershire; salt; pepper,Roll between two glasses with ice.,Highball,Celery stalk,United States,Long,"A savory brunch drink of vodka, tomato juice and spices."
White Russian,Vodka,2 oz vodka; 1 oz coffee liqueur; 1 oz cream,"Build over ice, pour the cream last.",Rocks,,United States,On the rocks,"A creamy, sweet after-dinner drink of vodka, coffee liqueur and cream served over ice. Build it in the glass and pour the cream last so it floats and swirls into the coffee liqueur as you drink. Use heavy cream for a richer body or whole milk for a lighter one."
Sea Breeze,Vodka,1 1/2 oz vodka; 3 oz cranberry juice; 1 oz grapefruit juice,Build over ice.,Highball,Lime wedge,United States,Long,"The Sea Breeze is a refreshing vodka cocktail served in a highball glass. It is easy to make at home and is loved by cocktail fans around the world. Whether you are hosting a party or relaxing after work, the Sea Breeze is a great choice that everyone will enjoy. Try it today and impress your guests."
Screwdriver,Vodka,2 oz vodka; 4 oz orange juice,Build over ice.,Highball,Orange slice,United States,Long,"The Screwdriver is a refreshing vodka cocktail served in a highball glass. It is easy to make at home and is loved by cocktail fans around the world. Whether you are hosting a party or relaxing after work, the Screwdriver is a great choice that everyone will enjoy. Try it today and impress your guests."
Pisco Sour,Pisco,2 oz pisco; 1 oz lime juice; 3/4 oz sugar syrup; 1 egg white; Angostura bitters,"Dry shake, then shake with ice, strain and dot with bitters.",Coupe,Bitters drops,Peru,Up,"A shaken drink of pisco, lime juice, sugar syrup and egg white, finished with drops of Angostura bitters on the foam. Peru and Chile both claim it as their national drink. Dry shake first to build a thick foam, then shake again with ice. Use fresh lime juice only."
Sidecar,Brandy,2 oz cognac; 1 oz orange liqueur; 3/4 oz lemon juice,Shake with ice and strain into a chilled coupe.,Coupe,"Sugar rim, orange twist",France,Up,"A sour of cognac, orange liqueur and lemon juice, served up, sometimes with a sugared rim. The balance is close to a Daiquiri or Margarita, with brandy bringing a rounder, fruitier character. Taste it before rimming the glass, because the sugar can push a well-balanced drink too sweet."
Brandy Alexander,Brandy,1 oz brandy; 1 oz creme de cacao; 1 oz cream,Shake with ice and strain.,,,,,"Brandy, cream and creme de cacao shaken until cold and served with nutmeg."
Jack Rose,,2 oz applejack; 3/4 oz lemon juice; 1/2 oz grenadine,Shake with ice and strain.,Coupe,,,,"A tart apple brandy sour colored with grenadine. Applejack gives it a warm, fruity base, while lemon keeps it sharp. Use real pomegranate grenadine if you can, since bottled versions can be flat and overly sweet, and shake hard so the drink comes out cold and lightly frothy."
,Brandy,1 oz brandy; 1 oz lemon juice,Shake and strain.,Coupe,,,Up,Unlabeled draft entry from an import that lost its name column. Kept here so the data check has a row with no identity to report.
Aperol Spritz,Aperitif,3 oz prosecco; 2 oz Aperol; splash of soda,"Build over ice in a large wine glass, stir once.",Wine glass,Orange slice,Italy,Long,"A light, bittersweet aperitif of Aperol, prosecco and a splash of soda, built over ice in a large wine glass. A common ratio is three parts prosecco, two parts Aperol and a splash of soda. Garnish with an orange slice. It is low in alcohol compared with most cocktails."
Americano,Aperitif,1 1/2 oz Campari; 1 1/2 oz sweet vermouth; soda water,Build over ice and top with soda.,Highball,Orange slice,Italy,Long,"A low-alcohol aperitif of Campari, sweet vermouth and soda water, served over ice with an orange slice. The Negroni is usually described as a variation that swaps the soda for gin. Build it in the glass, top with soda, and stir once gently."
Old Fashioned,Whiskey,2 oz bourbon or rye; 1 sugar cube; 2 dashes Angostura bitters; splash of water,"Stir the sugar, bitters and water in the glass, add whiskey and a large ice cube, stir until cold.",Rocks,Orange peel,United States,On the rocks,"A short, spirit-forward drink built in the glass. Sugar and bitters are stirred with a splash of water, then whiskey and a large ice cube go in. The result is slow-sipping and lightly sweet, with the grain character of the whiskey left in front. Bourbon gives a rounder drink; rye a drier one."
"""


class InputError(Exception):
    """Bad arguments or unreadable input; mapped to exit code 2."""


# ---------------------------------------------------------------- text helpers

def fold(text: str) -> str:
    """Lowercase, strip accents."""
    text = unicodedata.normalize("NFKD", text.lower())
    return "".join(c for c in text if not unicodedata.combining(c))


def words(text: str) -> list[str]:
    return WORD_RE.findall(fold(text))


def key_of(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", fold(text).replace("&", "and"))


def short_list(items: list, cap: int = 3) -> str:
    """Comma list capped at `cap` items, then "and N more" (keeps big groups readable)."""
    head = ", ".join(map(str, items[:cap]))
    return head if len(items) <= cap else f"{head} and {len(items) - cap} more"


def is_missing(value: str | None) -> bool:
    return value is None or value.strip().lower() in PLACEHOLDERS


# ---------------------------------------------------------------- similarity

def similar_groups(sets: list[frozenset], threshold: float) -> list[list[int]]:
    """Groups (size >= 2, as index lists) of sets linked by Jaccard similarity >= threshold.

    Exact, not sampled. Identical sets are collapsed first. The rest use a 2-prefix-filter
    join: order each set's tokens rarest-first; two sets with Jaccard >= t overlap in at
    least ceil(t * |x|) tokens, so their prefixes of length |x| - ceil(t|x|) + 2 must share
    at least two tokens (one, for tiny sets). Only such pairs are verified with the real
    Jaccard value, and pairs already in one group are skipped.
    """
    unique: dict[frozenset, list[int]] = defaultdict(list)
    for i, s in enumerate(sets):
        if s:
            unique[s].append(i)
    reps = list(unique)
    freq = Counter(tok for s in reps for tok in s)
    ordered = [sorted(s, key=lambda t: (freq[t], t)) for s in reps]
    parent = list(range(len(reps)))

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    index: dict[str, set[int]] = defaultdict(set)
    for i in sorted(range(len(reps)), key=lambda k: len(reps[k])):
        n = len(ordered[i])
        need = math.ceil(threshold * n)
        seen: set[int] = set()
        shared: set[int] = set()  # appear in the postings of two or more prefix tokens
        for tok in ordered[i][:min(n, n - need + 2)]:
            posting = index[tok]
            shared |= seen & posting
            seen |= posting
            posting.add(i)
        for j in (shared if need >= 2 else seen):
            if find(i) == find(j) or len(reps[j]) < threshold * n:
                continue
            inter = len(reps[i] & reps[j])
            if inter / (n + len(reps[j]) - inter) >= threshold:
                parent[find(j)] = find(i)
    clusters: dict[int, list[int]] = defaultdict(list)
    for r, s in enumerate(reps):
        clusters[find(r)].extend(unique[s])
    return sorted((sorted(c) for c in clusters.values() if len(c) > 1), key=lambda c: c[0])


# ---------------------------------------------------------------- input

def read_table(text: str) -> tuple[list[str], list[dict]]:
    if not text.strip():
        raise InputError("CSV is empty")
    try:
        dialect = csv.Sniffer().sniff(text[:4096], delimiters=",;\t|")
    except csv.Error:
        dialect = csv.excel
    reader = csv.DictReader(io.StringIO(text), dialect=dialect)
    if not reader.fieldnames:
        raise InputError("CSV has no header row")
    reader.fieldnames = [h.strip() for h in reader.fieldnames]
    rows = list(reader)
    if not rows:
        raise InputError("CSV has a header but no data rows")
    return reader.fieldnames, rows


def resolve(names: str | None, headers: list[str], flag: str) -> list[str]:
    if not names:
        return []
    by_lower = {h.lower(): h for h in headers}
    out = []
    for raw in names.split(","):
        name = raw.strip()
        if not name:
            continue
        if name.lower() not in by_lower:
            raise InputError(f"{flag}: no column named {name!r}; columns: {', '.join(headers)}")
        out.append(by_lower[name.lower()])
    return out


# ---------------------------------------------------------------- analysis

def analyze(headers: list[str], rows: list[dict], required: list[str], optional: list[str],
            prose: str | None, key_fields: list[str], min_prose: int, min_optional: int,
            near_dup: float, template: float) -> dict:
    n = len(rows)
    sheet_row = [i + 2 for i in range(n)]
    values = [{h: (r.get(h) or "").strip() for h in headers} for r in rows]
    reasons: list[list[dict]] = [[] for _ in range(n)]

    def add(i: int, code: str, severity: str, text: str) -> None:
        reasons[i].append({"code": code, "severity": severity, "text": text})

    def label(i: int) -> str:
        parts = [values[i][k] for k in key_fields if not is_missing(values[i][k])]
        return " / ".join(parts) if parts else f"(row {sheet_row[i]})"

    missing_count: Counter = Counter()
    for i in range(n):
        v = values[i]
        # identity and completeness
        gone = [f for f in required if is_missing(v[f])]
        for f in gone:
            missing_count[(f, "required")] += 1
        if is_missing(v[key_fields[0]]):
            add(i, "key_missing", "suppress", f"no identity: {key_fields[0]} is empty")
        elif gone:
            add(i, "required_missing", "hold", f"missing required: {', '.join(gone)}")
        absent = [f for f in optional if is_missing(v[f])]
        for f in absent:
            missing_count[(f, "optional")] += 1
        need = min(min_optional, len(optional))
        have = len(optional) - len(absent)
        if need and have < need:
            add(i, "optional_below_min", "hold", f"only {have} of {len(optional)} optional fields filled (gate {need})")
        if prose:
            count = len(words(v[prose])) if not is_missing(v[prose]) else 0
            if is_missing(v[prose]):
                missing_count[(prose, "prose")] += 1
                add(i, "prose_missing", "hold", f"{prose} is empty")
            elif count < min_prose:
                add(i, "prose_short", "hold", f"{prose} has {count} words (gate {min_prose})")

    # exact duplicates and key collisions
    by_key: dict[str, list[int]] = defaultdict(list)
    for i in range(n):
        if any(r["code"] == "key_missing" for r in reasons[i]):
            continue
        by_key[tuple(key_of(values[i][k]) for k in key_fields)].append(i)
    key_groups = []
    suppressed_dupes: set[int] = set()
    for members in by_key.values():
        if len(members) < 2:
            continue
        first = members[0]
        sig = lambda i: tuple(key_of(values[i][f]) for f in required)
        for i in members[1:]:
            if sig(i) == sig(first):
                add(i, "duplicate_row", "suppress", f"exact copy of row {sheet_row[first]} ({label(first)}) on all required fields")
                suppressed_dupes.add(i)
            else:
                add(i, "key_collision", "hold", f"key matches row {sheet_row[first]} ({label(first)}) after folding case, accents, punctuation; one URL slug for two rows")
        key_groups.append([sheet_row[i] for i in members])

    skip = suppressed_dupes | {i for i in range(n) if any(r["code"] == "key_missing" for r in reasons[i])}

    # near-duplicate rows
    declared = list(dict.fromkeys(required + optional + ([prose] if prose else [])))
    sets, ids = [], []
    for i in range(n):
        if i in skip:
            continue
        toks = frozenset(f"{f}:{w}" for f in declared for w in words(values[i][f]) if not is_missing(values[i][f]))
        sets.append(toks)
        ids.append(i)
    near_groups = []
    in_near: set[int] = set()
    for grp in similar_groups(sets, near_dup):
        members = [ids[g] for g in grp]
        keeper = members[0]
        near_groups.append([sheet_row[i] for i in members])
        in_near.update(members)
        for i in members[1:]:
            if not any(r["code"] == "key_collision" for r in reasons[i]):
                add(i, "near_duplicate", "hold",
                    f"near-duplicate of row {sheet_row[keeper]} ({label(keeper)}); merge the two or add what makes this one different")

    identical_groups, template_groups = [], []
    if prose:
        # identical prose
        by_text: dict[str, list[int]] = defaultdict(list)
        for i in range(n):
            if i not in skip and not is_missing(values[i][prose]):
                by_text[" ".join(words(values[i][prose]))].append(i)
        in_identical: set[int] = set()
        for members in by_text.values():
            if len(members) > 1:
                identical_groups.append([sheet_row[i] for i in members])
                in_identical.update(members)
                for i in members:
                    other = short_list([sheet_row[j] for j in members if j != i])
                    add(i, "prose_identical", "hold", f"{prose} is identical to row {other}")
        # templated prose
        t_sets, t_ids = [], []
        for i in range(n):
            if i in skip or i in in_near or i in in_identical or is_missing(values[i][prose]):
                continue
            mask_values = sorted({values[i][f] for f in declared if f != prose
                                  and not is_missing(values[i][f]) and MASK_MIN_CHARS <= len(values[i][f]) <= 120},
                                 key=len, reverse=True)
            text = values[i][prose]
            if mask_values:
                pat = "|".join(re.escape(m) for m in mask_values)
                text = re.sub(rf"(?<!\w)(?:{pat})(?!\w)", " zvarz ", text, flags=re.I)
            text = re.sub(r"\b\d+(?:[.,/]\d+)*\b", " znumz ", text)
            skeleton = words(text)
            if len(skeleton) < TEMPLATE_MIN_WORDS:
                continue
            t_sets.append(frozenset(" ".join(skeleton[k:k + 3]) for k in range(len(skeleton) - 2)))
            t_ids.append(i)
        for grp in similar_groups(t_sets, template):
            members = [t_ids[g] for g in grp]
            template_groups.append([sheet_row[i] for i in members])
            for i in members:
                other = short_list([sheet_row[j] for j in members if j != i])
                add(i, "prose_templated", "hold",
                    f"{prose} is the same sentence frame as row {other} once each row's own values are removed")

    # verdicts
    out_rows = []
    for i in range(n):
        verdict = max((r["severity"] for r in reasons[i]), key=SEVERITY.get, default="publish")
        out_rows.append({"row": sheet_row[i], "id": label(i), "verdict": verdict, "reasons": reasons[i]})

    tally = Counter(r["verdict"] for r in out_rows)
    code_counts = Counter(r["code"] for rs in reasons for r in rs)
    return {
        "rows": out_rows,
        "summary": {
            "total": n,
            "publish": tally["publish"],
            "hold": tally["hold"],
            "suppress": tally["suppress"],
            "share_publishable_pct": round(100 * tally["publish"] / n, 1),
            "most_missing_fields": [
                {"field": f, "kind": kind, "missing": c, "share_pct": round(100 * c / n, 1)}
                for (f, kind), c in missing_count.most_common()
            ],
            "reason_counts": dict(code_counts.most_common()),
            "near_duplicate_groups": near_groups,
            "identical_prose_groups": identical_groups,
            "templated_prose_groups": template_groups,
            "key_groups": key_groups,
        },
    }


# ---------------------------------------------------------------- output

def render_text(result: dict, cfg: dict, source: str, show_all: bool, limit: int) -> str:
    s = result["summary"]
    out = [
        f"Dataset quality: {source} ({s['total']} rows)",
        f"Gates (owner-adjustable; not Google rules): required={','.join(cfg['required'])}; "
        f"optional={','.join(cfg['optional']) or '-'} (min {min(cfg['min_optional'], len(cfg['optional']))}); "
        f"prose={cfg['prose'] or '-'} (min {cfg['min_prose'] if cfg['prose'] else '-'} words); key={','.join(cfg['key_fields'])}",
        f"Similarity: near-duplicate >= {cfg['near_dup']}, templated prose >= {cfg['template']}",
        "",
        "SET SUMMARY",
        f"  publish {s['publish']} ({s['share_publishable_pct']}%) | hold {s['hold']} | suppress {s['suppress']}",
    ]
    if s["most_missing_fields"]:
        out.append("  Most-missing fields: " + ", ".join(
            f"{m['field']} ({m['missing']}, {m['share_pct']}%)" for m in s["most_missing_fields"][:6]))
    if s["reason_counts"]:
        out.append("  Reasons: " + ", ".join(f"{k} {v}" for k, v in s["reason_counts"].items()))
    for title, key in (("Key collisions / exact duplicates", "key_groups"),
                       ("Near-duplicate groups (first row = proposed keeper)", "near_duplicate_groups"),
                       ("Identical prose", "identical_prose_groups"),
                       ("Templated prose", "templated_prose_groups")):
        if s[key]:
            out.append(f"  {title}: " + " | ".join("rows " + short_list(g, 8) for g in s[key][:10]) + (f" | ... {len(s[key]) - 10} more groups (see --json)" if len(s[key]) > 10 else ""))
    shown = [r for r in result["rows"] if show_all or r["verdict"] != "publish"]
    out += ["", f"ROWS ({'all' if show_all else 'hold and suppress'}; {len(result['rows']) - len([r for r in result['rows'] if r['verdict'] != 'publish'])} publish rows {'shown' if show_all else 'not listed'})"]
    for r in shown[:limit]:
        out.append(f"  row {r['row']:<4} {r['verdict'].upper():<8} {r['id']}")
        for reason in r["reasons"]:
            out.append(f"      - {reason['text']}")
    if len(shown) > limit:
        out.append(f"  ... {len(shown) - limit} more rows; raise --limit or use --json")
    out += ["", "Only publish rows clear your gate. Fix hold rows and re-run; keep suppress rows out of the index (merge, delete, or noindex)."]
    return "\n".join(out)


def split_list(text: str | None) -> list[str]:
    return [p.strip() for p in (text or "").split(",") if p.strip()]


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Gate dataset rows before they become pages: publish, hold, or suppress.")
    ap.add_argument("csv", nargs="?", help="CSV file, or '-' for stdin")
    ap.add_argument("--required", help="comma-separated columns every published row must have")
    ap.add_argument("--optional", help="comma-separated columns that make a row richer")
    ap.add_argument("--prose-field", help="column holding the per-row prose")
    ap.add_argument("--key-fields", help="columns that identify a row (default: first required column)")
    ap.add_argument("--min-prose-words", type=int, default=DEFAULT_MIN_PROSE_WORDS,
                    help=f"minimum prose words (default {DEFAULT_MIN_PROSE_WORDS})")
    ap.add_argument("--min-optional", type=int, default=DEFAULT_MIN_OPTIONAL,
                    help=f"minimum filled optional fields (default {DEFAULT_MIN_OPTIONAL})")
    ap.add_argument("--near-dup-threshold", type=float, default=NEAR_DUP_SIMILARITY,
                    help=f"row similarity that marks near-duplicates (default {NEAR_DUP_SIMILARITY})")
    ap.add_argument("--template-threshold", type=float, default=TEMPLATE_SIMILARITY,
                    help=f"prose similarity that marks a template (default {TEMPLATE_SIMILARITY})")
    ap.add_argument("--show-all", action="store_true", help="also list publish rows in text output")
    ap.add_argument("--limit", type=int, default=100, help="max rows listed in text output (default 100)")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    ap.add_argument("--demo", action="store_true", help="run on built-in 40-row sample with planted problems")
    args = ap.parse_args(argv)

    try:
        for flag, val in (("--near-dup-threshold", args.near_dup_threshold), ("--template-threshold", args.template_threshold)):
            if not 0.3 <= val <= 1.0:
                raise InputError(f"{flag} must be between 0.3 and 1.0")
        if args.min_prose_words < 0 or args.min_optional < 0:
            raise InputError("--min-prose-words and --min-optional cannot be negative")
        if args.demo:
            text = DEMO_CSV
            source = "demo data"
            required = split_list(args.required) or ["name", "spirit", "ingredients", "method"]
            optional = split_list(args.optional) or ["glass", "garnish", "origin", "serve"]
            prose_name = args.prose_field or "description"
            key_names = args.key_fields
        else:
            if not args.csv or not args.required:
                raise InputError("give a CSV file and --required, or use --demo")
            try:
                if args.csv == "-":
                    text, source = sys.stdin.read(), "stdin"
                else:
                    with open(args.csv, encoding="utf-8-sig", newline="") as f:
                        text, source = f.read(), args.csv
            except (OSError, UnicodeDecodeError) as exc:
                raise InputError(f"cannot read {args.csv}: {exc}")
            required, optional = split_list(args.required), split_list(args.optional)
            prose_name, key_names = args.prose_field, args.key_fields
        headers, rows = read_table(text)
        required = resolve(",".join(required), headers, "--required")
        optional = resolve(",".join(optional), headers, "--optional")
        if not required:
            raise InputError("--required needs at least one column")
        if set(required) & set(optional):
            raise InputError("a column cannot be both required and optional")
        prose = resolve(prose_name, headers, "--prose-field")[0] if prose_name else None
        key_fields = resolve(key_names, headers, "--key-fields") or required[:1]
        cfg = {"required": required, "optional": optional, "prose": prose, "key_fields": key_fields,
               "min_prose": args.min_prose_words, "min_optional": args.min_optional,
               "near_dup": args.near_dup_threshold, "template": args.template_threshold}
    except InputError as exc:
        print(f"[error] {exc}", file=sys.stderr)
        return 2

    result = analyze(headers, rows, required, optional, prose, key_fields, args.min_prose_words,
                     args.min_optional, args.near_dup_threshold, args.template_threshold)
    if args.json:
        print(json.dumps({"source": source, "gates": cfg, **result}, indent=2, ensure_ascii=False))
    else:
        print(render_text(result, cfg, source, args.show_all, max(args.limit, 1)))
    return 0


if __name__ == "__main__":
    sys.exit(main())

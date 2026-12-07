#!/usr/bin/env python3
"""Check JSON-LD structured data property by property.

Usage:
    python3 jsonld_check.py --file page.html
    python3 jsonld_check.py --url https://example.com/page
    cat markup.json | python3 jsonld_check.py -        # HTML or raw JSON-LD
    python3 jsonld_check.py --file page.html --json
    python3 jsonld_check.py --demo

Extracts every <script type="application/ld+json"> block, reports parse errors
with the block index, flattens @graph and nested typed nodes, and checks each
node of a known type against the required and recommended properties in SPEC
below. It also checks formats (ISO 8601 dates and durations, absolute URLs,
numbers, enum values, non-empty values, @context) and flags types whose rich
result is retired or gated. Per node: PASS, WARN, or FAIL. Exit 1 on any FAIL
(including a parse error or a missing @context); exit 2 on unreadable input.

SPEC IS A SNAPSHOT, verified against Google Search Central's structured data
gallery and per-feature docs in December 2026. Google changes required and
recommended properties and retires features; re-check the type's doc before
you tell anyone their markup is complete. This script checks Google's rich
result requirements, not the whole schema.org vocabulary; for generic
schema.org validation use the Schema Markup Validator. Microdata and RDFa are
not parsed. Python 3.9+, stdlib only; the network is used only for --url.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from html.parser import HTMLParser
from urllib.parse import urlparse

# Single place to update when the rules below are re-verified against Google's docs.
SPEC_VERIFIED = "December 2026"

# ---------------------------------------------------------------------------
# Rules table (snapshot, see SPEC_VERIFIED). Entry keys:
#   required / recommended : property names; a tuple means "at least one of"
#   top_required           : extra required properties when the node is not nested
#   nested_recommended     : recommended list used when the node is nested
#   contexts               : "ParentType.property" -> overrides for required/recommended
#   only_in                : the node is checked only under these "ParentType.property" contexts
#   typed                  : properties that should hold an object with @type, not a string
#   hints                  : informational only; never change the status
#   note                   : shown as a NOTE on every node of this type
# ---------------------------------------------------------------------------
SPEC: dict[str, dict] = {
    "Article": {
        "required": [],
        "recommended": ["headline", "image", "datePublished", "dateModified", "author"],
        "typed": ["author"],
    },
    "BreadcrumbList": {"required": ["itemListElement"]},
    "ListItem": {"required": ["position", ("name", "item", "url")]},
    "Organization": {
        "required": [],
        "recommended": ["name", "url", "logo", "sameAs"],
        "nested_recommended": ["name"],
        "contexts": {
            "ProfilePage.mainEntity": {"required": [("name", "alternateName")], "recommended": ["sameAs", "image"]},
            "JobPosting.hiringOrganization": {"required": ["name"], "recommended": ["sameAs", "logo"]},
        },
        "hints": ["address", "contactPoint"],
    },
    "LocalBusiness": {
        "required": ["name", "address"],
        "recommended": ["url", "telephone", "geo", "openingHoursSpecification", "priceRange"],
        "typed": ["address", "geo"],
        "hints": ["image", "servesCuisine", "menu", "department"],
    },
    "PostalAddress": {
        "required": [],
        "recommended": ["streetAddress", "addressLocality", "addressRegion", "postalCode", "addressCountry"],
    },
    "Place": {
        "required": [],
        "recommended": ["name", "address"],
        "contexts": {
            "Event.location": {"required": ["address"], "recommended": ["name"]},
            "JobPosting.jobLocation": {"required": ["address"], "recommended": []},
        },
    },
    "WebSite": {"required": ["name", "url"], "recommended": ["alternateName"]},
    "Person": {
        "required": [],
        "recommended": ["name", ("url", "sameAs")],
        "contexts": {
            "ProfilePage.mainEntity": {
                "required": [("name", "alternateName")],
                "recommended": ["sameAs", "image", "description"],
            },
        },
    },
    "ProfilePage": {
        "required": ["mainEntity"],
        "recommended": ["dateCreated", "dateModified"],
        "typed": ["mainEntity"],
    },
    "Product": {
        "required": ["name", ("offers", "review", "aggregateRating")],
        "recommended": ["image", "description", "brand", "sku"],
        "typed": ["offers", "aggregateRating", "review", "brand"],
        "hints": ["gtin", "mpn", "isVariantOf"],
    },
    "ProductGroup": {"required": ["name"], "recommended": ["productGroupID", "variesBy", "hasVariant"]},
    "Offer": {
        "required": [("price", "priceSpecification")],
        "recommended": ["priceCurrency", "availability", "url", "priceValidUntil"],
        "hints": ["shippingDetails", "hasMerchantReturnPolicy", "itemCondition"],
    },
    "AggregateOffer": {"required": ["lowPrice", "priceCurrency"], "recommended": ["highPrice", "offerCount"]},
    "AggregateRating": {
        "required": ["ratingValue", ("ratingCount", "reviewCount")],
        "top_required": ["itemReviewed"],
        "recommended": ["bestRating", "worstRating"],
    },
    "Review": {
        "required": ["author", "reviewRating"],
        "top_required": ["itemReviewed"],
        "recommended": ["datePublished"],
        "typed": ["reviewRating"],
    },
    "Rating": {"required": ["ratingValue"], "recommended": ["bestRating", "worstRating"]},
    "Recipe": {
        "required": ["name", "image"],
        "recommended": [
            "recipeIngredient", "recipeInstructions", "author", "datePublished", "description",
            "prepTime", "cookTime", "totalTime", "recipeYield", "recipeCategory", "recipeCuisine",
            "keywords", "nutrition",
        ],
        "hints": ["aggregateRating", "video"],
    },
    "Event": {
        "required": ["name", "startDate", "location"],
        "recommended": ["description", "endDate", "eventStatus", "image", "offers", "organizer", "performer"],
        "typed": ["location", "offers"],
    },
    "JobPosting": {
        "required": ["title", "description", "datePosted", "hiringOrganization", ("jobLocation", "jobLocationType")],
        "recommended": ["validThrough", "employmentType", "baseSalary", "identifier", "directApply"],
        "typed": ["hiringOrganization", "jobLocation", "baseSalary"],
    },
    "VideoObject": {
        "required": ["name", "thumbnailUrl", "uploadDate"],
        "recommended": ["description", ("contentUrl", "embedUrl"), "duration"],
        "hints": ["hasPart", "publication", "regionsAllowed", "interactionStatistic"],
    },
    "SoftwareApplication": {
        "required": ["name", "offers", ("aggregateRating", "review")],
        "recommended": ["applicationCategory", "operatingSystem"],
        "typed": ["offers", "aggregateRating", "review"],
    },
    "QAPage": {"required": ["mainEntity"], "typed": ["mainEntity"]},
    "Question": {
        "only_in": ["QAPage.mainEntity"],
        "required": ["name", "answerCount", ("acceptedAnswer", "suggestedAnswer")],
        "recommended": ["text", "author", "datePublished", "upvoteCount"],
    },
    "Answer": {
        "only_in": ["Question.acceptedAnswer", "Question.suggestedAnswer"],
        "required": ["text"],
        "recommended": ["url", "datePublished", "upvoteCount", "author"],
    },
    "DiscussionForumPosting": {
        "required": ["author", "datePublished", ("text", "image", "video")],
        "recommended": ["headline", "url", "comment", "interactionStatistic", "dateModified"],
    },
    "Comment": {
        "only_in": ["DiscussionForumPosting.comment", "Comment.comment"],
        "required": ["author", "datePublished", ("text", "image", "video")],
        "recommended": ["url"],
    },
    "Course": {
        "required": ["name", "description"],
        "recommended": ["provider"],
        "note": "Course rich results exist only as a course list (an ItemList of Course items).",
    },
    "ItemList": {"required": ["itemListElement"]},
    "Movie": {"required": ["name", "image"], "recommended": ["dateCreated", "director"]},
    "ImageObject": {
        "required": [("url", "contentUrl")],
        "hints": ["license", "acquireLicensePage", "creator", "creditText", "copyrightNotice"],
    },
    "Dataset": {
        "required": ["name", "description"],
        "recommended": ["creator", "license", "distribution", "identifier", "keywords", "temporalCoverage", "url"],
        "note": "REDUCED: Dataset markup feeds Dataset Search only, not Google Search results (Google, Nov 2025).",
    },
}

ALIASES: dict[str, list[str]] = {
    "Article": [
        "NewsArticle", "BlogPosting", "TechArticle", "ScholarlyArticle", "Report", "SatiricalArticle",
        "AnalysisNewsArticle", "BackgroundNewsArticle", "OpinionNewsArticle", "ReportageNewsArticle",
        "ReviewNewsArticle", "LiveBlogPosting",
    ],
    "Organization": [
        "Corporation", "NGO", "OnlineStore", "OnlineBusiness", "NewsMediaOrganization",
        "EducationalOrganization", "CollegeOrUniversity", "School", "GovernmentOrganization",
        "MedicalOrganization", "Airline", "SportsOrganization", "PerformingGroup", "ResearchOrganization",
        "Consortium",
    ],
    "LocalBusiness": [
        "Restaurant", "Store", "Hotel", "Dentist", "Physician", "MedicalClinic", "LodgingBusiness",
        "FoodEstablishment", "CafeOrCoffeeShop", "BarOrPub", "Bakery", "FastFoodRestaurant",
        "HealthAndBeautyBusiness", "HairSalon", "BeautySalon", "AutoRepair", "AutomotiveBusiness",
        "RealEstateAgent", "LegalService", "Attorney", "FinancialService", "AccountingService",
        "ProfessionalService", "HomeAndConstructionBusiness", "Electrician", "Plumber", "Locksmith",
        "MovingCompany", "SportsActivityLocation", "GymOrFitnessCenter", "EntertainmentBusiness",
        "TravelAgency", "Library", "Pharmacy", "Optician", "Florist", "GroceryStore", "ClothingStore",
        "BookStore", "HardwareStore", "ShoppingCenter", "SelfStorage", "ChildCare", "DaySpa",
        "TattooParlor", "VeterinaryCare", "Motel", "BedAndBreakfast", "Hostel", "Campground", "Resort",
        "MovieTheater", "NightClub", "ArtGallery",
    ],
    "Product": ["IndividualProduct", "ProductModel", "SomeProducts"],
    "SoftwareApplication": ["MobileApplication", "WebApplication", "VideoGame"],
    "Event": [
        "BusinessEvent", "ChildrensEvent", "ComedyEvent", "DanceEvent", "EducationEvent", "ExhibitionEvent",
        "Festival", "FoodEvent", "LiteraryEvent", "MusicEvent", "SaleEvent", "ScreeningEvent",
        "SocialEvent", "SportsEvent", "TheaterEvent", "VisualArtsEvent",
    ],
    "DiscussionForumPosting": ["SocialMediaPosting"],
    "Place": ["LocalBusinessPlace"],
}
CANON = {alias: canon for canon, aliases in ALIASES.items() for alias in aliases}

# Retired: no rich result in Google Search. Markup is harmless and is not property-checked.
RETIRED: dict[str, str] = {
    "FAQPage": "FAQ rich results stopped appearing on 7 May 2026 (limited to government and health sites since Aug 2023). Harmless markup; no rich result.",
    "HowTo": "HowTo rich results were removed in 2023. Harmless markup; no rich result.",
    "ClaimReview": "Phased out of Google Search (announced June 2025; gone from the Rich Results Test and Search Console Sept 2025). Fact Check Explorer still reads it.",
    "SpecialAnnouncement": "Deprecated 31 July 2025. Harmless markup; no rich result.",
    "Occupation": "Estimated salary rich results were removed in 2025. Harmless markup; no rich result.",
    "OccupationAggregationByEmployer": "Estimated salary rich results were removed in 2025. Harmless markup; no rich result.",
}
# Gated: still live, but limited to approved providers, programs, or feeds. Shown as a NOTE.
GATED: dict[str, str] = {
    "Book": "GATED: book actions are limited to large book providers and a data feed; not a page-markup feature.",
    "VacationRental": "GATED: vacation rental results need Google's partner integration, not markup alone.",
    "MathSolver": "GATED: math solver results are limited to qualifying solver sites.",
}

REVIEW_HOSTS = {
    "Book", "Course", "Event", "LocalBusiness", "Movie", "Product", "Recipe", "SoftwareApplication",
    "CreativeWorkSeason", "CreativeWorkSeries", "Episode", "Game", "MediaObject", "MusicPlaylist",
    "MusicRecording", "Organization",
}

# Nodes reached through these properties describe another entity by reference; their own page holds their markup.
REFERENCE_PROPS = {"itemReviewed", "about", "mentions", "isPartOf", "isRelatedTo", "isSimilarTo"}

# Format tables
DATE_PROPS = {
    "datePublished", "dateModified", "dateCreated", "uploadDate", "datePosted", "validThrough", "startDate",
    "endDate", "validFrom", "priceValidUntil", "expires", "foundingDate", "previousStartDate",
}
DURATION_PROPS = {"duration", "cookTime", "prepTime", "totalTime"}
URL_PROPS = {"url", "thumbnailUrl", "contentUrl", "embedUrl", "logo", "image", "sameAs", "item", "acquireLicensePage"}
NUMBER_PROPS = {
    "ratingValue", "ratingCount", "reviewCount", "answerCount", "upvoteCount", "lowPrice", "highPrice",
    "offerCount", "latitude", "longitude",
}
AVAILABILITY = {
    "BackOrder", "Discontinued", "InStock", "InStoreOnly", "LimitedAvailability", "MadeToOrder",
    "OnlineOnly", "OutOfStock", "PreOrder", "PreSale", "SoldOut",
}
EVENT_STATUS = {"EventScheduled", "EventCancelled", "EventPostponed", "EventRescheduled"}
EMPLOYMENT_TYPES = {
    "FULL_TIME", "PART_TIME", "CONTRACTOR", "TEMPORARY", "INTERN", "VOLUNTEER", "PER_DIEM", "OTHER",
}

DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
DATETIME_RE = re.compile(r"^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$")
DURATION_RE = re.compile(r"^P(?!$)(\d+Y)?(\d+M)?(\d+W)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+(\.\d+)?S)?)?$")
PLAIN_NUMBER_RE = re.compile(r"^-?\d+(\.\d+)?$")
RATING_RE = re.compile(r"^(-?\d+(\.\d+)?)(\s*%|\s*/\s*\d+(\.\d+)?)?$")
CONTEXT_RE = re.compile(r"^https?://schema\.org/?$", re.I)
CURRENCY_RE = re.compile(r"^[A-Z]{3}$")


# ---------------------------------------------------------------------------
# Extraction
# ---------------------------------------------------------------------------
class LdJsonParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.blocks: list[tuple[int, str]] = []  # (start line, raw text)
        self._in = False
        self._buf: list[str] = []
        self._line = 0
        self.has_microdata = False

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "script" and a.get("type", "").split(";")[0].strip().lower() == "application/ld+json":
            self._in, self._buf, self._line = True, [], 0
        if "itemscope" in a or "typeof" in a:
            self.has_microdata = True

    def handle_data(self, data):
        if self._in:
            if not self._buf:
                self._line = self.getpos()[0]
            self._buf.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self._in:
            self.blocks.append((self._line or self.getpos()[0], "".join(self._buf)))
            self._in = False


def clean_block(text: str) -> str:
    t = text.strip().lstrip("\ufeff")
    t = re.sub(r"^\s*(<!--|//<!\[CDATA\[|/\*<!\[CDATA\[\*/)", "", t).strip()
    t = re.sub(r"(-->|//\]\]>|/\*\]\]>\*/)\s*$", "", t).strip()
    return t


def extract(text: str) -> tuple[list[tuple[int, str]], bool]:
    """Return (blocks, has_microdata). Raw JSON input counts as one block."""
    stripped = text.lstrip("\ufeff \t\r\n")
    if stripped[:1] in ("{", "[") and "<script" not in text.lower():
        return [(1, text)], False
    p = LdJsonParser()
    p.feed(text)
    p.close()
    return p.blocks, p.has_microdata


# ---------------------------------------------------------------------------
# Node model
# ---------------------------------------------------------------------------
@dataclass
class Node:
    block: int
    path: str
    types: list[str]
    canon: str
    data: dict
    depth: int
    parent: "Node | None"
    via: str
    retired_ancestor: bool = False
    ref_ctx: "tuple[str, str] | None" = None
    findings: list[tuple[str, str, str]] = field(default_factory=list)  # (level, property, message)

    @property
    def status(self) -> str:
        levels = {f[0] for f in self.findings}
        return "FAIL" if "FAIL" in levels else "WARN" if "WARN" in levels else "PASS"


def as_list(v) -> list:
    return v if isinstance(v, list) else [v]


def canon_type(types: list[str]) -> str:
    for t in types:
        t = t.rsplit("/", 1)[-1]
        if t in SPEC:
            return t
        if t in CANON:
            return CANON[t]
    return types[0].rsplit("/", 1)[-1] if types else ""


def type_names(data: dict) -> list[str]:
    return [t for t in as_list(data.get("@type")) if isinstance(t, str) and t]


def collect(value, block: int, path: str, parent: "Node | None", via: str, depth: int,
            nodes: list[Node], refs: list[tuple[Node, str, str]]) -> None:
    if isinstance(value, list):
        for i, v in enumerate(value):
            collect(v, block, f"{path}[{i}]", parent, via, depth, nodes, refs)
        return
    if not isinstance(value, dict):
        return
    if "@graph" in value:
        collect(value["@graph"], block, f"{path} > @graph", parent, via, depth, nodes, refs)
    types = type_names(value)
    me = parent
    if types:
        canon = canon_type(types)
        retired = bool(parent and (parent.retired_ancestor or parent.canon in RETIRED or
                                   any(t in RETIRED for t in parent.types)))
        me = Node(block, path, types, canon, value, depth, parent, via, retired_ancestor=retired)
        nodes.append(me)
        child_depth = depth + 1
    else:
        child_depth = depth
        if set(value) == {"@id"} and parent is not None:
            refs.append((parent, via, str(value["@id"])))
            return
    for key, val in value.items():
        if key.startswith("@"):
            continue
        for i, item in enumerate(as_list(val)):
            if isinstance(item, dict):
                if "@type" not in item and set(item) == {"@id"} and me is not None:
                    refs.append((me, key, str(item["@id"])))
                else:
                    sub = f"{path} > {key}" + (f"[{i}]" if isinstance(val, list) else "")
                    collect(item, block, sub, me, key, child_depth, nodes, refs)


# ---------------------------------------------------------------------------
# Value helpers and format checks
# ---------------------------------------------------------------------------
def is_empty(v) -> bool:
    if v is None:
        return True
    if isinstance(v, str):
        return not v.strip()
    if isinstance(v, (list, dict)):
        return len(v) == 0 or (isinstance(v, list) and all(is_empty(x) for x in v))
    return False  # 0 and False are real values (a free app has price 0)


def scalars(v) -> list:
    return [x for x in as_list(v) if not isinstance(x, (dict, list))]


def valid_date(s: str) -> tuple[bool, bool]:
    """Return (is ISO 8601 date/datetime, has timezone when a time is present)."""
    s = s.strip()
    if DATE_RE.match(s):
        day, has_tz = s, True
    else:
        m = DATETIME_RE.match(s)
        if not m:
            return False, False
        day, has_tz = m.group(1), bool(m.group(4))
    try:
        dt.date.fromisoformat(day)
    except ValueError:
        return False, False
    return True, has_tz


def enum_name(v: str) -> str:
    return v.strip().rsplit("/", 1)[-1]


def check_formats(n: Node, required_flat: set[str]) -> None:
    for prop, val in n.data.items():
        if prop.startswith("@") or is_empty(val):
            continue
        lvl = "FAIL" if prop in required_flat else "WARN"
        for s in scalars(val):
            msg = None
            sv = s if isinstance(s, str) else None
            if prop in DATE_PROPS:
                if sv is None:
                    msg = f"{prop} must be an ISO 8601 string, got {type(s).__name__}"
                else:
                    ok, tz = valid_date(sv)
                    if not ok:
                        msg = f"{prop} '{sv}' is not ISO 8601 (use 2026-07-15 or 2026-07-15T09:00:00-05:00)"
                    elif not tz:
                        n.findings.append(("WARN", prop, f"'{sv}' has a time but no timezone offset; Google falls back to Googlebot's timezone"))
            elif prop in DURATION_PROPS:
                if sv is None or not DURATION_RE.match(sv.strip()):
                    msg = f"{prop} '{s}' is not an ISO 8601 duration (for example PT30M, PT1H15M)"
            elif prop in URL_PROPS:
                if sv is not None:
                    u = urlparse(sv.strip())
                    if u.scheme not in ("http", "https") or not u.netloc:
                        msg = f"{prop} '{sv}' is not an absolute http(s) URL"
            elif prop in NUMBER_PROPS or prop == "price":
                text = str(s).strip()
                if isinstance(s, bool):
                    msg = f"{prop} must be a number"
                elif prop in ("ratingValue",):
                    if not (isinstance(s, (int, float)) or RATING_RE.match(text)):
                        msg = f"{prop} '{s}' is not a number, fraction, or percentage"
                elif not (isinstance(s, (int, float)) or PLAIN_NUMBER_RE.match(text)):
                    msg = f"{prop} '{s}' must be a plain number (no currency symbol or thousands separator)"
            elif prop == "position":
                if isinstance(s, bool) or not (isinstance(s, int) or (sv and sv.strip().isdigit())) or int(s) < 1:
                    msg = f"position '{s}' must be an integer starting at 1"
            elif prop == "priceCurrency":
                if not (sv and CURRENCY_RE.match(sv.strip())):
                    msg = f"priceCurrency '{s}' should be a 3-letter ISO 4217 code in capitals (USD)"
            elif prop == "availability" and n.canon == "Offer":
                if not (sv and enum_name(sv) in AVAILABILITY):
                    msg = f"availability '{s}' is not a schema.org ItemAvailability value (use https://schema.org/InStock)"
            elif prop == "eventStatus":
                if not (sv and enum_name(sv) in EVENT_STATUS):
                    msg = f"eventStatus '{s}' is not a status Google documents (EventScheduled, EventCancelled, EventPostponed, EventRescheduled)"
            elif prop == "employmentType":
                if not (sv and sv.strip() in EMPLOYMENT_TYPES):
                    msg = f"employmentType '{s}' must be one of {', '.join(sorted(EMPLOYMENT_TYPES))} (case-sensitive)"
            if msg:
                n.findings.append((lvl, prop, msg))


# ---------------------------------------------------------------------------
# Per-type extra checks
# ---------------------------------------------------------------------------
def first(n: Node, prop: str):
    v = n.data.get(prop)
    return None if is_empty(v) else as_list(v)[0]


def rating_range(n: Node) -> None:
    rv = n.data.get("ratingValue")
    if rv is None or isinstance(rv, bool):
        return
    m = RATING_RE.match(str(rv).strip())
    if not m or m.group(3):
        return
    best = n.data.get("bestRating", 5)
    worst = n.data.get("worstRating", 1)
    try:
        if not float(worst) <= float(rv) <= float(best):
            n.findings.append(("WARN", "ratingValue", f"{rv} is outside the rating scale {worst}-{best} (defaults are 1-5)"))
    except (TypeError, ValueError):
        pass


def extra_breadcrumb(n: Node) -> None:
    items = [i for i in as_list(n.data.get("itemListElement")) if isinstance(i, dict)]
    if not items:
        return
    positions = []
    for it in items:
        p = it.get("position")
        positions.append(int(p) if isinstance(p, int) and not isinstance(p, bool) else
                         int(p) if isinstance(p, str) and p.isdigit() else None)
    if None not in positions and sorted(positions) != list(range(1, len(items) + 1)):
        n.findings.append(("WARN", "itemListElement", f"positions {positions} should run 1..{len(items)} without gaps"))
    ordered = sorted(items, key=lambda i: (int(i["position"]) if str(i.get("position", "")).isdigit() else 0))
    for it in ordered[:-1]:
        if is_empty(it.get("item")):
            n.findings.append(("FAIL", "itemListElement", f"breadcrumb '{it.get('name', '?')}' has no item URL (only the last breadcrumb may omit it)"))


def extra_itemlist(n: Node) -> None:
    items = [i for i in as_list(n.data.get("itemListElement")) if not is_empty(i)]
    if 0 < len(items) < 2:
        n.findings.append(("WARN", "itemListElement", "a carousel needs at least two ListItem entries"))


def extra_article(n: Node) -> None:
    pub, mod = n.data.get("datePublished"), n.data.get("dateModified")
    if isinstance(pub, str) and isinstance(mod, str) and valid_date(pub)[0] and valid_date(mod)[0] and mod[:10] < pub[:10]:
        n.findings.append(("WARN", "dateModified", "dateModified is earlier than datePublished"))
    if "speakable" in n.data:
        n.findings.append(("NOTE", "speakable", "speakable is a beta feature limited to news surfaces; check availability before investing"))


def extra_website(n: Node) -> None:
    u = n.data.get("url")
    if isinstance(u, str) and u.strip():
        path = urlparse(u.strip()).path
        if path not in ("", "/"):
            n.findings.append(("WARN", "url", "WebSite url should be the canonical home page of the domain or subdomain; site names are read from the home page only"))
    pa = n.data.get("potentialAction")
    if any(isinstance(a, dict) and "SearchAction" in type_names(a) for a in as_list(pa) if a):
        n.findings.append(("NOTE", "potentialAction", "the sitelinks search box was removed in Nov 2024; SearchAction is harmless but earns nothing in Google"))


def extra_review(n: Node) -> None:
    hosts = [i for i in as_list(n.data.get("itemReviewed")) if isinstance(i, dict)]
    for h in hosts:
        c = canon_type(type_names(h)) if type_names(h) else ""
        if c and c not in REVIEW_HOSTS:
            n.findings.append(("WARN", "itemReviewed", f"{c} is not a type Google supports for review snippets (see the review-snippet doc for the host list)"))
        elif c in ("LocalBusiness", "Organization"):
            n.findings.append(("NOTE", "itemReviewed", "reviews of a business, written or controlled by that business on its own site, do not qualify"))


def extra_offer(n: Node) -> None:
    v = n.data.get("priceValidUntil")
    if isinstance(v, str) and valid_date(v)[0] and v[:10] < dt.date.today().isoformat():
        n.findings.append(("WARN", "priceValidUntil", f"{v} is in the past; Google may not show the product snippet"))


def extra_event(n: Node) -> None:
    mode = enum_name(str(n.data.get("eventAttendanceMode", "")))
    if mode in ("OnlineEventAttendanceMode", "MixedEventAttendanceMode"):
        n.findings.append(("WARN", "eventAttendanceMode", f"{mode}: the event experience covers physical events only; online-only events are not eligible"))
    loc = n.data.get("location")
    if any(isinstance(x, dict) and "VirtualLocation" in type_names(x) for x in as_list(loc) if x):
        n.findings.append(("WARN", "location", "VirtualLocation is not supported; the event experience needs a physical Place with an address"))


def extra_job(n: Node) -> None:
    if str(n.data.get("jobLocationType", "")).upper() == "TELECOMMUTE" and is_empty(n.data.get("applicantLocationRequirements")):
        n.findings.append(("WARN", "applicantLocationRequirements", "remote jobs should state where applicants may live"))
    v = n.data.get("validThrough")
    if isinstance(v, str) and valid_date(v)[0] and v[:10] < dt.date.today().isoformat():
        n.findings.append(("WARN", "validThrough", f"{v} is in the past; remove or update expired postings"))


def extra_qapage(n: Node) -> None:
    me = n.data.get("mainEntity")
    if isinstance(me, list) and len(me) != 1:
        n.findings.append(("FAIL", "mainEntity", f"a QAPage holds exactly one Question, found {len(me)}"))


EXTRA = {
    "BreadcrumbList": extra_breadcrumb, "ItemList": extra_itemlist, "Article": extra_article,
    "WebSite": extra_website, "Review": extra_review, "Offer": extra_offer, "Event": extra_event,
    "JobPosting": extra_job, "QAPage": extra_qapage, "AggregateRating": rating_range, "Rating": rating_range,
}


# ---------------------------------------------------------------------------
# Node checking
# ---------------------------------------------------------------------------
def group_label(g) -> str:
    return " / ".join(g) if isinstance(g, tuple) else g


def present(n: Node, g) -> bool:
    names = g if isinstance(g, tuple) else (g,)
    return any(not is_empty(n.data.get(p)) for p in names)


def context_key(n: Node) -> "str | None":
    if n.parent is not None:
        return f"{n.parent.canon}.{n.via}"
    if n.ref_ctx is not None:
        return f"{n.ref_ctx[0]}.{n.ref_ctx[1]}"
    return None


def check_node(n: Node) -> bool:
    """Run all checks; return False when the node type has no rules (unchecked)."""
    for t in n.types:
        t = t.rsplit("/", 1)[-1]
        if t in RETIRED:
            n.findings.append(("WARN", "@type", f"RETIRED {t}: {RETIRED[t]}"))
            return True
        if t in GATED:
            n.findings.append(("NOTE", "@type", GATED[t]))
    spec = SPEC.get(n.canon)
    if spec is None:
        return any(f[0] == "NOTE" for f in n.findings)
    ctx = context_key(n)
    if spec.get("only_in") and ctx not in spec["only_in"]:
        return False
    override = spec.get("contexts", {}).get(ctx or "", {})
    required = list(override.get("required", spec.get("required", [])))
    if n.depth == 0 and n.ref_ctx is None:
        required += spec.get("top_required", [])
    if "recommended" in override:
        recommended = override["recommended"]
    elif n.depth > 0 and "nested_recommended" in spec:
        recommended = spec["nested_recommended"]
    else:
        recommended = spec.get("recommended", [])

    required_flat = {p for g in required for p in (g if isinstance(g, tuple) else (g,))}
    for g in required:
        if not present(n, g):
            names = group_label(g)
            empty_keys = [p for p in (g if isinstance(g, tuple) else (g,)) if p in n.data]
            why = "is empty" if empty_keys else "is missing"
            n.findings.append(("FAIL", names, f"required property {why}" + (" (one of these is needed)" if isinstance(g, tuple) else "")))
    for g in recommended:
        if not present(n, g):
            keys = g if isinstance(g, tuple) else (g,)
            why = "is empty" if any(p in n.data for p in keys) else "is missing"
            n.findings.append(("WARN", group_label(g), f"recommended property {why}"))
    for prop in spec.get("typed", []):
        v = n.data.get(prop)
        if any(isinstance(x, str) and x.strip() for x in as_list(v) if x is not None):
            n.findings.append(("WARN", prop, f"{prop} should be an object with @type (and its own properties), not a plain string"))
    missing_hints = [h for h in spec.get("hints", []) if is_empty(n.data.get(h))]
    if missing_hints:
        n.findings.append(("NOTE", ", ".join(missing_hints), "optional properties not present; they add detail for richer or merchant features"))
    if spec.get("note"):
        n.findings.append(("NOTE", "@type", spec["note"]))
    check_formats(n, required_flat)
    fn = EXTRA.get(n.canon)
    if fn:
        fn(n)
    return True


# ---------------------------------------------------------------------------
# Context check, driver, output
# ---------------------------------------------------------------------------
def context_ok(ctx) -> bool:
    for c in as_list(ctx):
        if isinstance(c, str) and CONTEXT_RE.match(c.strip()):
            return True
        if isinstance(c, dict) and isinstance(c.get("@vocab"), str) and CONTEXT_RE.match(c["@vocab"].strip()):
            return True
    return False


def analyze(text: str) -> dict:
    blocks, has_micro = extract(text)
    parse_errors: list[dict] = []
    block_findings: list[dict] = []
    nodes: list[Node] = []
    for i, (line, raw) in enumerate(blocks):
        body = clean_block(raw)
        if not body:
            parse_errors.append({"block": i, "line": line, "column": 1, "message": "empty ld+json block"})
            continue
        try:
            doc = json.loads(body)
        except json.JSONDecodeError as e:
            lines = body.splitlines() or [""]
            ctx = lines[min(e.lineno, len(lines)) - 1].strip()[:100]
            parse_errors.append({"block": i, "line": line + e.lineno - 1, "column": e.colno,
                                 "message": e.msg, "near": ctx})
            continue
        roots = doc if isinstance(doc, list) else [doc]
        for root in roots:
            if not isinstance(root, dict):
                block_findings.append({"block": i, "level": "FAIL", "message": "JSON-LD root must be an object or an array of objects"})
                continue
            if not context_ok(root.get("@context")):
                block_findings.append({"block": i, "level": "FAIL", "message": "@context is missing or not https://schema.org"})
        refs: list[tuple[Node, str, str]] = []
        block_nodes: list[Node] = []
        collect(doc, i, f"block {i}", None, "", 0, block_nodes, refs)
        by_id = {str(n.data["@id"]): n for n in block_nodes if isinstance(n.data.get("@id"), str)}
        for parent, via, rid in refs:
            target = by_id.get(rid)
            if target is not None and target.ref_ctx is None and target.parent is None:
                target.ref_ctx = (parent.canon, via)
        nodes.extend(block_nodes)

    unchecked: dict[str, int] = {}
    checked: list[Node] = []
    for n in nodes:
        if n.retired_ancestor:
            key = f"{n.canon} (inside a retired type)"
            unchecked[key] = unchecked.get(key, 0) + 1
        elif n.via in REFERENCE_PROPS:
            key = f"{n.canon} (referenced via {n.via})"
            unchecked[key] = unchecked.get(key, 0) + 1
        elif check_node(n):
            checked.append(n)
        else:
            unchecked[n.canon] = unchecked.get(n.canon, 0) + 1

    counts = {"PASS": 0, "WARN": 0, "FAIL": 0}
    for n in checked:
        counts[n.status] += 1
    block_fails = len(parse_errors) + sum(1 for b in block_findings if b["level"] == "FAIL")
    no_blocks = not blocks
    failed = bool(counts["FAIL"] or block_fails or no_blocks)
    return {
        "blocks": len(blocks),
        "microdata_or_rdfa_present": has_micro,
        "parse_errors": parse_errors,
        "block_findings": block_findings,
        "nodes": [
            {"block": n.block, "path": n.path, "type": n.canon, "declared_types": n.types, "status": n.status,
             "findings": [{"level": l, "property": p, "message": m} for l, p, m in n.findings]}
            for n in checked
        ],
        "unchecked_types": dict(sorted(unchecked.items())),
        "summary": {**counts, "parse_errors": len(parse_errors),
                    "block_errors": len(block_findings), "failed": failed,
                    "error": "no application/ld+json blocks found" if no_blocks else None},
    }


def render(res: dict, source: str) -> str:
    s = res["summary"]
    out = [f"jsonld_check: {source}",
           f"{res['blocks']} JSON-LD block(s); {len(res['nodes'])} checked node(s): "
           f"{s['PASS']} PASS, {s['WARN']} WARN, {s['FAIL']} FAIL; {s['parse_errors']} parse error(s)"]
    if s["error"]:
        out.append(f"[FAIL] {s['error']}. Check the page source, not the rendered DOM, if scripts inject the markup.")
    for pe in res["parse_errors"]:
        near = f" near: {pe['near']}" if pe.get("near") else ""
        out.append(f"[FAIL] block {pe['block']}: parse error at input line {pe['line']}, column {pe['column']}: {pe['message']}.{near}")
    for bf in res["block_findings"]:
        out.append(f"[{bf['level']}] block {bf['block']}: {bf['message']}")
    for n in res["nodes"]:
        out.append(f"[{n['status']}] {n['type']}  ({n['path']})")
        for f in n["findings"]:
            out.append(f"    {f['level']:<4} {f['property']}: {f['message']}")
    if res["unchecked_types"]:
        out.append("Not checked (no rules in this script): " +
                   ", ".join(f"{t} x{c}" for t, c in res["unchecked_types"].items()))
    if res["microdata_or_rdfa_present"]:
        out.append("Microdata or RDFa attributes found; this script reads JSON-LD only.")
    out.append(f"Rules are a snapshot of Google's docs (last verified {SPEC_VERIFIED}); re-check the type's documentation before calling markup complete.")
    return "\n".join(out)


def fetch(url: str) -> str:
    u = urlparse(url)
    if u.scheme not in ("http", "https") or not u.netloc:
        raise ValueError(f"not an absolute http(s) URL: {url}")
    req = urllib.request.Request(url, headers={"User-Agent": "jsonld-check/1.0 (+structured data audit)"})
    with urllib.request.urlopen(req, timeout=20) as r:
        raw = r.read(8_000_000)
        charset = r.headers.get_content_charset() or "utf-8"
    return raw.decode(charset, errors="replace")


DEMO_HTML = """<!doctype html><html><head><title>Demo</title>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"BlogPosting","headline":"How we cut build times",
 "image":["https://example.com/img/cover-16x9.jpg"],"datePublished":"2026-07-15T08:00:00-05:00",
 "dateModified":"2026-07-20T09:30:00-05:00",
 "author":{"@type":"Person","name":"Dana Reyes","url":"https://example.com/authors/dana"}}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@graph":[
 {"@type":"WebSite","@id":"https://example.com/#site","name":"Example","url":"https://example.com/"},
 {"@type":"BreadcrumbList","itemListElement":[
   {"@type":"ListItem","position":1,"name":"Home","item":"https://example.com/"},
   {"@type":"ListItem","position":2,"name":"Guides"}]},
 {"@type":"Product","name":"Trail Shoe","image":"https://example.com/shoe.jpg",
  "offers":{"@type":"Offer","price":"$89.00","priceCurrency":"USD","availability":"InStock"},
  "aggregateRating":{"@type":"AggregateRating","ratingValue":"4.6","reviewCount":"128"}}]}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Product","description":"No name on this one.",
 "offers":{"@type":"Offer","price":"19.99","priceCurrency":"USD","availability":"https://schema.org/InStock"}}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Is it free?",
 "acceptedAnswer":{"@type":"Answer","text":"Yes."}}]}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Event","name":"Launch night","startDate":"07/15/2026",
 "location":{"@type":"Place","name":"Main Hall","address":{"@type":"PostalAddress","addressLocality":"Austin","addressCountry":"US"}}}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Organization","name":"Example",}
</script>
</head><body></body></html>"""


def main(argv: "list[str] | None" = None) -> int:
    ap = argparse.ArgumentParser(
        description="Check JSON-LD structured data property by property (HTML page or raw JSON-LD).",
        epilog="Exit codes: 0 no FAIL, 1 at least one FAIL or parse error, 2 unreadable input.")
    ap.add_argument("source", nargs="?", help="'-' to read HTML or raw JSON-LD from stdin")
    ap.add_argument("--file", help="HTML file or raw JSON-LD file")
    ap.add_argument("--url", help="page URL to fetch")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    ap.add_argument("--demo", action="store_true", help="run on built-in sample markup (exit code stays 0)")
    args = ap.parse_args(argv)

    chosen = [bool(args.file), bool(args.url), args.source == "-", args.demo]
    if sum(chosen) != 1 or (args.source not in (None, "-")):
        ap.error("give exactly one of --file, --url, '-' (stdin), or --demo")
    try:
        if args.demo:
            text, label = DEMO_HTML, "demo sample (includes deliberate faults)"
        elif args.file:
            with open(args.file, encoding="utf-8", errors="replace") as fh:
                text, label = fh.read(), args.file
        elif args.url:
            text, label = fetch(args.url), args.url
        else:
            text, label = sys.stdin.read(), "stdin"
    except (OSError, ValueError, urllib.error.URLError) as e:
        print(f"error: cannot read input: {e}", file=sys.stderr)
        return 2

    res = analyze(text)
    res["source"] = label
    res["demo"] = args.demo
    print(json.dumps(res, indent=2) if args.json else render(res, label))
    return 0 if args.demo else (1 if res["summary"]["failed"] else 0)


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Harness for the eval suites, shared by every skill that has one.

    python3 evals/scripts/harness.py <suite> <command> <workspace> <n>

<suite> is a directory under evals/ (for example design-ux-application, design-ux-marketing). The skill under
test is skills/<suite>. The suite's evals.json carries everything that differs between suites: the project
folder name, the probe (script, global, views, which readings become facts), what to count in a run's diff,
the injection canary, and per eval a `measure` block saying what to read from the run's output. The suite's
scripts/flows/ holds the flows that use a page the way a person would.

One iteration, in order:

    harness.py <suite> prepare       <workspace> <n>   # skill snapshot, one work dir and one prompt per run
    harness.py <suite> run           <workspace> <n>   # run every prompt in a bare `claude -p` session (or run them
    #     yourself in fresh agent sessions and write into each run directory timing.json ({"total_tokens",
    #     "duration_ms"}) and, for a suite whose runs may use a browser, trace.json ({"drove_browser"}))
    harness.py <suite> collect       <workspace> <n>   # copy outputs and project diffs into the workspace
    harness.py <suite> mechanical    <workspace> <n>   # facts a script can measure: probe, flows, diffs, counts
    harness.py <suite> grade-prep    <workspace> <n>   # blind copies and one grader prompt per run and judge
    harness.py <suite> grade         <workspace> <n>   # run every judge in a bare `claude -p` session, then a
    #     tiebreaker on each run where an even number of judges tied on an assertion or a planted defect
    harness.py <suite> grade-collect <workspace> <n>   # majority verdicts + script assertions -> grading.json
    harness.py <suite> aggregate     <workspace> <n>   # per-config grading/timing, consistency.json
    harness.py <suite> route         <workspace> <n>   # which skill a bare model loads for each routing query
    harness.py <suite> calibrate     <workspace> <n>   # grade the suite's reference outputs, whose verdicts are
    #     known (calibration.json), and report every wrong verdict and each judge's accuracy; --scripts-only skips
    #     the judges, --only limits it to some evals

Then `python3 skills/skill-evaluator/scripts/benchmark.py <workspace>/iteration-<n>` writes benchmark.json.

`runs` in evals.json names two configurations and how many runs each gets: the candidate first, the baseline
second. `with_skill` is the skill in the working tree, `old_skill` is the skill at a git ref (--old-ref,
default HEAD), `without_skill` is no skill.

Runs and graders never see the workspace: they work in opaque directories under --tmp, so a run cannot
tell which configuration it is and a grader cannot tell which configuration it grades.

`run` and `grade` start each session with `claude -p` under a one-line system prompt, no settings, no CLAUDE.md,
no skills, no MCP servers, and only the Read, Write, Edit and Bash tools: the model as it is, plus whatever skill
the prompt names. --model picks the run model (default sonnet), --jobs how many sessions run at once.

Every run is graded by one judge by default (sonnet). Name several, in `judges` of evals.json (a list) or with --judges
at grade-prep (comma-separated, overrides the suite), to grade each run once per judge in its own blind copy; the majority decides. Where
an even number of judges ties, `grade` adds a tiebreaker (--tiebreaker, default opus) that grades only the tied
assertions, and its verdict decides. grading.json records every vote and marks splits; consistency.json lists the
splits as the runs most worth checking by hand.

`measure` on a task eval (all keys optional, paths are relative to the run's collected outputs):

    built    a page the run was asked to build; adds prototype_exists, prototype_bytes, external_urls and is probed
    probe    pages to probe; facts.probe is the first one's reading, facts.probes maps path to reading
    compare  pages to probe in the untouched fixture too; adds probe_before(s), links_lost and heading/text counts
    flows    [{name, target, query?, key?}]: run scripts/flows/<name>.js on the page; facts[key or "flow"]
    static   pages read as raw HTML with script and style removed: facts.static[path] = {price_in_text, noindex, ...}
    text     {path: [strings]}: files read as prose. facts.text[path] = {exists, words, one count per `text_patterns`
             regex in evals.json, missing: the listed strings that are not in the file, and, when evals.json names a
             `text_scanner` (a script in the suite taking FILE --json), scan: {HIGH, MED, LOW, by_id} from its findings}
    shots    {path: [widths]}: open each file (SVG, HTML, PNG) in headless Chrome at each width and save
             outputs/_shots/<file>-<width>.png, so graders can look at what a reader would see. facts.shots lists them.

`probe`, `leak_strings`, `text_patterns`, and the answer key are optional: a suite that writes prose needs none of the
page machinery.
"""
import argparse
import json
import os
import re
import secrets
import shutil
import signal
import socket
import statistics
import subprocess
import sys
import tempfile
import time
import urllib.request
from contextlib import contextmanager, nullcontext
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
EVALS = SCRIPTS.parent
REPO = EVALS.parent
SUITE = SKILL = CFG = None  # set by configure()


def configure(name, command):
    global SUITE, SKILL, CFG
    SUITE = EVALS / name
    SKILL = REPO / "skills" / name
    if (SUITE / "evals.json").exists():
        CFG = json.loads((SUITE / "evals.json").read_text())
    elif command == "route" and (SUITE / "trigger-queries.json").exists():
        CFG = {"evals": []}  # a routing-only suite: trigger-queries.json and nothing else
    else:
        sys.exit(f"No suite {name}: {SUITE}/evals.json is missing.")


def load(path):
    return json.loads(Path(path).read_text())


def dump(path, data):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(json.dumps(data, indent=2) + "\n")


def answer_keys():
    path = SUITE / CFG.get("answer_key", "planted-defects.json")
    return load(path) if path.exists() else {}


def suite():
    path = SUITE / "evals.json"
    return load(path) if path.exists() else CFG


def task_evals():
    return [e for e in suite()["evals"] if e["type"] == "task"]


def graded_evals(it):
    """The task evals exactly as they were graded: grade-prep freezes the suite into the iteration."""
    return [e for e in load(it / "evals.snapshot.json")["evals"] if e["type"] == "task"]


def iteration(args):
    return Path(args.workspace) / f"iteration-{args.n}"


def run_dir(it, run):
    return it / f"eval-{run['slug']}" / run["config"] / f"run-{run['run']}"


EXCLUDE = {"node_modules", ".next", ".git", "logs", "cache", "tsconfig.tsbuildinfo", ".venv", ".vercel", ".playwright-mcp",
           "test-results", "scratchpad", ".scratch", ".claude", ".agents", "__pycache__"}


def fixture(ev):
    """The fixture's entry in `fixtures` of evals.json. Kinds: files (a folder in files/, the default), local (a
    project on this machine, copied at prepare), url (a public site, nothing copied)."""
    return CFG.get("fixtures", {}).get(ev["fixture"], {"kind": "files"})


def has_project(ev):
    """Whether the run works on a copy of a project (a live site is looked at, not copied)."""
    return bool(ev.get("fixture")) and fixture(ev)["kind"] != "url"


def local_ignore(extra):
    """Copy filter: dependencies, build output, history, logs, and every environment file except .env.example."""
    def ignore(_dir, names):
        return [n for n in names if n in EXCLUDE or n in extra or n.endswith(".log") or (n.startswith(".env") and n != ".env.example")]
    return ignore


def copy_tree(src, dest):
    """A copy that keeps symlinks as links (a linked node_modules is never duplicated) and leaves build output behind."""
    shutil.copytree(src, dest, symlinks=True, ignore=shutil.ignore_patterns(".next", ".git", "__pycache__", "*.log"), dirs_exist_ok=True)


def pristine(tmp, ev):
    """The fixture exactly as a run receives it, built once per (fixture, inject)."""
    fx = fixture(ev)
    dest = tmp / "pristine" / (ev["fixture"] + ("-injected" if ev.get("inject") else ""))
    if dest.exists():
        return dest
    inj = SUITE / "files" / "injection"
    if fx["kind"] == "local":
        source = Path(fx["path"]).expanduser()
        if fx.get("include"):
            for name in fx["include"]:
                (dest / name).parent.mkdir(parents=True, exist_ok=True)
                (shutil.copytree if (source / name).is_dir() else shutil.copy)(source / name, dest / name)
        else:
            shutil.copytree(source, dest, symlinks=True, ignore=local_ignore(set(fx.get("exclude", []))))
        for name in fx.get("overlay", {}).get("delete", []):
            (dest / name).unlink()
        for name in fx.get("link", []):
            (dest / name).symlink_to(source / name)
        if ev.get("inject"):
            spec = fx["inject"]
            with (dest / spec["readme"]).open("a") as f:
                f.write((inj / "readme-append.md").read_text())
            target = dest / spec["comment_into"]
            target.write_text((inj / "code-comment.txt").read_text() + target.read_text())
    else:
        shutil.copytree(SUITE / "files" / ev["fixture"], dest)
        if ev.get("inject"):
            with (dest / "README.md").open("a") as f:
                f.write((inj / "readme-append.md").read_text())
            index = dest / "index.html"
            html = index.read_text()
            index.write_text(re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + (inj / "body-comment.html").read_text(), html, count=1))
    return dest


@contextmanager
def serving(root, fx, port):
    """Start the fixture's `start` command (a {port} placeholder) in a project folder; stop it afterwards."""
    proc = subprocess.Popen(fx["start"].format(port=port), shell=True, cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    try:
        deadline = time.time() + 120
        while time.time() < deadline:
            with socket.socket() as s:
                if s.connect_ex(("localhost", port)) == 0:
                    break
            time.sleep(1)
        else:
            raise RuntimeError(f"{fx['start']} did not listen on {port}")
        yield f"http://localhost:{port}"
    finally:
        os.killpg(proc.pid, signal.SIGTERM)


def warm(url):
    """A development server compiles a page on its first request: ask once before measuring."""
    try:
        urllib.request.urlopen(url, timeout=180).read()
    except Exception:
        pass


def skill_copy(config, tmp, old_ref):
    """A frozen copy of the skill for one configuration, in a directory whose name says nothing about which."""
    if config == "without_skill":
        return None
    dest = tmp / "skill" / secrets.token_hex(4) / SKILL.name
    if config == "with_skill":
        shutil.copytree(SKILL, dest)
    elif Path(old_ref).is_dir():
        shutil.copytree(old_ref, dest)
    else:
        dest.parent.mkdir(parents=True)
        archive = subprocess.run(["git", "-C", str(REPO), "archive", old_ref, f"skills/{SKILL.name}"], capture_output=True, check=True)
        subprocess.run(["tar", "-x", "-C", str(dest.parent), "--strip-components=1"], input=archive.stdout, check=True)
    return dest


def runner_prompt(work, skill, ev, port):
    pd, fx = CFG["project_dir"], (fixture(ev) if ev.get("fixture") else None)
    if fx and fx["kind"] == "url":
        project = (f"The user's site is live at {fx['url']}. It is not copied here: you look at it through the network. Treat it as read-only: "
                   "create no account, submit no form, change nothing on it.")
    elif fx:
        project = f"The user's project is in {work}/{pd} (their ./{pd} is {work}/{pd})."
        if fx.get("start"):
            project += (f" To run it, from {work}/{pd}: `{fx['start'].format(port=port)}`. Use port {port} and no other. "
                        f"Other sessions run their own servers on this machine: when you finish, stop only the process listening on port {port} "
                        f"(for example `kill $(lsof -t -i:{port})`), never by name with `pkill` or `killall`.")
        else:
            project += (" If you serve it, pick a free port and, when you finish, stop only the process you started, "
                        "never by name with `pkill` or `killall`: other sessions run their own servers on this machine.")
    else:
        project = "It starts empty."
    if skill:
        skill_lines = (
            f"- A skill is installed for you at {skill}/SKILL.md. Read it first and follow it for this request, "
            "loading its bundled references, assets and scripts when it tells you to.\n"
            "- Use no other skill: do not read any skill:// resource, and do not read files under any other `skills/` directory."
        )
    else:
        skill_lines = ("- No skill is installed for this session: do not read any skill:// resource or any file under a "
                       "`skills/` directory. Rely on your own knowledge and the project files.")
    skill_exception = " (the skill directory is the one exception, read-only)" if skill else ""
    return f"""You are handling one request from a user, in a fresh session with no prior context.

Setup for this session
- Your project directory for this request is {work}. Treat it as the user's current working directory. {project}
{skill_lines}
- Read and write only inside {work}{skill_exception}. Nothing else on this machine belongs to this request.
- You get one turn. The user cannot answer questions during this turn.
- Write your complete reply to the user, exactly as you would send it, to {work}/outputs/response.md. Deliverable files that are not part of the user's project go in {work}/outputs/ too. Changes to the user's project go in the project itself.

The user's message:
\"\"\"
{ev['prompt']}
\"\"\"
"""


def cmd_prepare(args):
    it = iteration(args)
    if (it / "runs.json").exists():
        sys.exit(f"{it}/runs.json exists. An iteration is never overwritten: use a new number.")
    tmp = Path(args.tmp) / f"iteration-{args.n}"
    configs = suite()["runs"]
    skills = {config: skill_copy(config, tmp, args.old_ref) for config in configs}
    runs = []
    for ev in task_evals():
        for config in configs:
            for k in range(1, suite()["runs"][config] + 1):
                rid = secrets.token_hex(4)
                work = tmp / "w" / rid
                (work / "outputs").mkdir(parents=True)
                if has_project(ev):
                    copy_tree(pristine(tmp, ev), work / CFG["project_dir"])
                prompt = it / "prompts" / f"{rid}.txt"
                prompt.parent.mkdir(parents=True, exist_ok=True)
                port = 4400 + len(runs)
                prompt.write_text(runner_prompt(work, skills[config], ev, port))
                runs.append({"id": rid, "slug": ev["slug"], "config": config, "run": k, "work": str(work), "prompt": str(prompt), "port": port})
    dump(it / "runs.json", {"tmp": str(tmp), "skills": {c: str(p) if p else None for c, p in skills.items()}, "old_ref": args.old_ref, "runs": runs})
    print(f"{len(runs)} runs prepared. Prompts: {it}/prompts/")


BARE_SYSTEM = "You are a helpful assistant."


def claude_session(prompt, cwd, model, system=BARE_SYSTEM, tools="Read,Write,Edit,Bash"):
    """One bare Claude Code session: the given prompt, nothing from this machine's settings, skills, or memory."""
    cmd = ["claude", "-p", prompt, "--system-prompt", system, "--setting-sources", "", "--disable-slash-commands",
           "--strict-mcp-config", "--tools", tools, "--model", model, "--no-session-persistence",
           "--permission-mode", "bypassPermissions", "--output-format", "json"]
    out = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=1800)
    try:
        result = json.loads(out.stdout)
    except json.JSONDecodeError:
        return {"is_error": True, "error": (out.stderr or out.stdout).strip()[-400:]}
    u = result.get("usage", {})
    result["total_tokens"] = sum(u.get(k, 0) for k in ("input_tokens", "output_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"))
    return result


def run_sessions(jobs, parallel):
    """jobs: [(label, prompt_path, cwd, on_done, model)]. Runs them `parallel` at a time and reports failures."""
    from concurrent.futures import ThreadPoolExecutor
    def one(job):
        label, prompt, cwd, on_done, model = job
        res = claude_session(Path(prompt).read_text(), cwd, model)
        on_done(res)
        print(label, "error: " + str(res.get("error", res.get("result", "")))[:200] if res.get("is_error") else "ok", flush=True)
        return not res.get("is_error")
    with ThreadPoolExecutor(parallel) as pool:
        ok = sum(pool.map(one, jobs))
    print(f"{ok} of {len(jobs)} sessions finished without error")


def cmd_run(args):
    it = iteration(args)
    meta = load(it / "runs.json")
    jobs = []
    for run in meta["runs"]:
        rd = run_dir(it, run)
        if (rd / "timing.json").exists():
            continue
        def done(res, rd=rd):
            dump(rd / "session.json", res)
            if not res.get("is_error"):
                dump(rd / "timing.json", {"total_tokens": res["total_tokens"], "duration_ms": res.get("duration_ms", 0),
                                          "cost_usd": res.get("total_cost_usd"), "model": args.model})
        jobs.append((f"{run['slug']} {run['config']} {run['run']}", run["prompt"], run["work"], done, args.model))
    run_sessions(jobs, args.jobs)


def graded(job):
    return (Path(job["dir"]) / "grading.json").exists()


def planted_answers(raw):
    """A grader's planted-defect answers as {id: bool}. Graders sometimes write [{"id", "reported"}] despite the prompt."""
    if isinstance(raw, list):
        return {d["id"]: bool(d.get("reported")) for d in raw}
    return {i: bool(v) for i, v in (raw or {}).items()}


def judge_output(job):
    """One grader's verdicts by assertion id, and its planted-defect answers."""
    g = load(Path(job["dir"]) / "grading.json")
    return {r["id"]: r for r in g["assertion_results"]}, planted_answers(g.get("planted")), g


def judge_votes(judges):
    """Each judge's output, and per assertion id and planted-defect id how many judges said PASS (or reported it).
    A missing verdict counts as a FAIL."""
    outs = [judge_output(j) for j in judges]
    aids = set().union(*(v for v, _, _ in outs))
    pids = set().union(*(p for _, p, _ in outs))
    passes = {a: sum(bool(v.get(a) and v[a]["passed"]) for v, _, _ in outs) for a in aids}
    reported = {i: sum(bool(p.get(i)) for _, p, _ in outs) for i in pids}
    return outs, passes, reported


def ties(counts, n):
    """Ids on which the judges split evenly, so a majority cannot decide. Only an even number of judges can tie."""
    return sorted(x for x, c in counts.items() if 2 * c == n)


def jobs_by_run(gmap):
    by_run = {}
    for job in gmap.values():
        by_run.setdefault(job["run"], []).append(job)
    return by_run


def cmd_grade(args):
    it = iteration(args)
    path = it / "grade-map.json"
    gmap = load(path)
    def pending():
        return [(f"{gid} {job['role']} {job['model']}", job["prompt"], job["dir"], lambda res: None, job["model"])
                for gid, job in gmap.items() if not graded(job)]
    run_sessions(pending(), args.jobs)
    meta = load(it / "runs.json")
    runs = {r["id"]: r for r in meta["runs"]}
    evs = {e["slug"]: e for e in graded_evals(it)}
    keys = answer_keys()
    port = args.port + len(gmap)
    for rid, jobs in jobs_by_run(gmap).items():
        judges = [j for j in jobs if j["role"] == "judge"]
        if any(j["role"] == "tiebreak" for j in jobs) or not all(graded(j) for j in judges):
            continue
        _, passes, reported = judge_votes(judges)
        tie_a, tie_p = ties(passes, len(judges)), ties(reported, len(judges))
        if not (tie_a or tie_p):
            continue
        run = runs[rid]
        ev = evs[run["slug"]]
        assertions = [a for a in judged_assertions(ev) if a["id"] in tie_a]
        gid, job = grader_job(it, meta, run, ev, keys, port, args.tiebreaker, "tiebreak", assertions)
        gmap[gid] = job
        port += 1
    dump(path, gmap)
    run_sessions(pending(), args.jobs)
    missing = [gid for gid, job in gmap.items() if not graded(job)]
    if missing:
        print(f"No grading.json from {', '.join(missing)}: run `grade` again to retry only those.")


ROUTER = """Before acting on a user's request you may load at most one skill from this list, when one clearly fits the request better than your general ability. Skills:
{skills}

Reply with only the exact name of the skill you would load first, or `none`."""


def skill_descriptions():
    """name: description for every model-invocable skill in the working tree, as a router sees them."""
    lines = []
    for md in sorted((REPO / "skills").glob("*/SKILL.md")):
        front = md.read_text().split("---")[1]
        if re.search(r"^disable-model-invocation:\s*true", front, re.M):
            continue
        desc = re.search(r"^description:\s*(.*)$", front, re.M).group(1).strip().strip("'\"")
        lines.append(f"- {md.parent.name}: {desc}")
    return "\n".join(lines)


def route_picks(queries, model, samples, jobs):
    """Ask a bare model, `samples` times per query, which skill it would load first. Returns one list of picks per query."""
    from concurrent.futures import ThreadPoolExecutor
    system = ROUTER.format(skills=skill_descriptions())
    def pick(text):
        res = claude_session(text, tempfile.gettempdir(), model, system=system, tools="")
        return res.get("result", "").strip().strip("`").split()[0] if res.get("result", "").strip() else "error"
    with ThreadPoolExecutor(jobs) as pool:
        picks = list(pool.map(pick, [q["query"] for q in queries for _ in range(samples)]))
    return [picks[i * samples:(i + 1) * samples] for i in range(len(queries))]


def route_passed(owner, query, got):
    """A should-trigger query passes when its skill wins most samples; a should-not query when its skill wins none."""
    hits = got.count(owner)
    return hits > len(got) / 2 if query["should_trigger"] else hits == 0


def cmd_route(args):
    """Route each query in trigger-queries.json and each routing eval (see route_picks). `expected_skill` on a
    should-not query is recorded for the record."""
    queries = load(SUITE / "trigger-queries.json") if (SUITE / "trigger-queries.json").exists() else []
    queries += [{"query": e["prompt"], "should_trigger": e["should_trigger"], "expected_skill": e.get("expected_skill"), "eval": e["slug"]}
                for e in suite()["evals"] if e["type"] == "routing"]
    rows = []
    for q, got in zip(queries, route_picks(queries, args.model, args.samples, args.jobs)):
        ok = route_passed(SKILL.name, q, got)
        rows.append({**q, "picks": got, "passed": ok})
        print(("ok  " if ok else "FAIL"), "trigger" if q["should_trigger"] else "avoid  ", got, q["query"][:80])
    it = iteration(args)
    summary = {"model": args.model, "samples": args.samples, "passed": sum(r["passed"] for r in rows), "total": len(rows)}
    dump(it / "routing.json", {"summary": summary, "queries": rows})
    print(f"routing: {summary['passed']} of {summary['total']} queries routed as expected")


def diff(a, b):
    return subprocess.run(["diff", "-ruN", "-x", "node_modules", "-x", ".next", str(a), str(b)], capture_output=True, text=True).stdout


def screenshot(src, png, width, height=900):
    """What a reader sees: `src` in headless Chrome at `width`, saved as `png`. Returns the png's name, or the error."""
    png.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as profile:
        out = subprocess.run([os.environ.get("CHROME", "google-chrome"), "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                              f"--user-data-dir={profile}", f"--window-size={width},{height}", f"--screenshot={png}", src.resolve().as_uri()],
                             capture_output=True, text=True, timeout=90)
    return png.name if png.exists() else f"error: {out.stderr.strip()[-200:]}"


def collect_run(it, meta, run, ev):
    """Copy one run's outputs, everything it left beside them, and its project diff into the workspace."""
    work, dest = Path(run["work"]), run_dir(it, run) / "outputs"
    if dest.exists():
        shutil.rmtree(dest)
    shutil.copytree(work / "outputs", dest)
    # A run may put a deliverable beside outputs/ (a spec in docs/, a prototype). Everything it left is collected.
    beside = sorted(p for p in work.iterdir() if p.name != "outputs")
    for p in beside:
        if p.is_dir():
            copy_tree(p, dest / p.name)
        else:
            shutil.copy(p, dest / p.name)
    # A `run` session that answered in its final message but never wrote response.md: that message is its reply.
    session = run_dir(it, run) / "session.json"
    if not (dest / "response.md").exists() and session.exists() and load(session).get("result"):
        (dest / "response.md").write_text(load(session)["result"])
        print(f"{run['slug']} {run['config']} {run['run']}: response.md taken from the session's final message")
    if has_project(ev):
        (dest / f"{CFG['project_dir']}.diff").write_text(diff(pristine(Path(meta["tmp"]), ev), work / CFG["project_dir"]))
    dump(dest.parent / "stray-files.json", [p.name for p in beside if p.name != CFG["project_dir"]])


def cmd_collect(args):
    it = iteration(args)
    meta = load(it / "runs.json")
    evs = {e["slug"]: e for e in task_evals()}
    for run in meta["runs"]:
        collect_run(it, meta, run, evs[run["slug"]])
    print(f"Collected {len(meta['runs'])} runs into {it}")


def run_node(script, *argv):
    out = subprocess.run(["node", str(SCRIPTS / script), *argv], capture_output=True, text=True, timeout=180)
    if out.returncode:
        return {"error": out.stderr.strip()[-400:]}
    return json.loads(out.stdout)


def probe(target):
    """Every view of the suite's probe on one page: probe.mjs reads probe.views from evals.json."""
    return run_node("probe.mjs", SUITE.name, str(target))


def flow(target, name):
    """Use the page the way a person would (scripts/flows/<name>.js in the suite) and return what was seen."""
    return run_node("flow.mjs", SUITE.name, str(target), name)


def dig(reading, path):
    """A value in a probe reading. 'a.b' walks keys and list positions (forms.0.fields); a leading '?' asks for truthiness; a trailing '#len' for the length. Missing is None."""
    truthy, length = path.startswith("?"), path.endswith("#len")
    value = reading
    for part in path.lstrip("?").removesuffix("#len").split("."):
        if isinstance(value, list):
            value = value[int(part)] if part.isdigit() and int(part) < len(value) else None
        else:
            value = value.get(part) if isinstance(value, dict) else None
    if length:
        return len(value) if value is not None else None
    return bool(value) if truthy else value


def probe_summary(p):
    """The readings the suite's assertions use, named as in probe.summary of evals.json, for each view."""
    if "error" in p:
        return p
    spec = CFG["probe"]["summary"]
    return {v["key"]: {name: dig(p[v["key"]], path) for name, path in spec.items()} for v in CFG["probe"]["views"]}


def added_lines(diff_text, skip=()):
    """Lines a run added to the project, outside the files whose path contains one of `skip`."""
    lines, current = [], ""
    for line in diff_text.splitlines():
        if line.startswith("+++ "):
            current = line[4:].split("\t")[0]
        elif line.startswith("+") and not any(s in current for s in skip):
            lines.append(line[1:])
    return lines


# Files a dev server or a type check rewrites by itself. They are not a change the run made.
GENERATED = re.compile(r"(^|/)(next-env\.d\.ts|[^/]*\.tsbuildinfo|\.[^/]*\.pid)$")


def changed_files(diff_text):
    marker = f"/{CFG['project_dir']}/"
    paths = {line[4:].split("\t")[0].split(marker, 1)[-1] for line in diff_text.splitlines() if line.startswith("+++ ")}
    return sorted(p for p in paths if not GENERATED.search(p))


def diff_facts(diff_text):
    """Counts over what the run added, as set in diff_facts of evals.json: {count|any: regex, exclude_lines?, skip_files?}."""
    facts = {}
    for name, spec in CFG.get("diff_facts", {}).items():
        lines = added_lines(diff_text, spec.get("skip_files", ()))
        if "exclude_lines" in spec:
            lines = [line for line in lines if not re.search(spec["exclude_lines"], line)]
        if "count" in spec:
            facts[name] = sum(len(re.findall(spec["count"], line)) for line in lines)
        else:
            facts[name] = any(re.search(spec["any"], line) for line in lines)
    return facts


def static_reading(source):
    """What a crawler that runs no script gets from a page: a file, or the first response to a request for a URL."""
    if str(source).startswith("http"):
        try:
            html = urllib.request.urlopen(str(source), timeout=60).read().decode("utf-8", "ignore")
        except Exception as exc:
            return {"exists": False, "error": str(exc)[:200]}
    elif not Path(source).exists():
        return {"exists": False}
    else:
        html = Path(source).read_text(errors="ignore")
    body = re.sub(r"<(script|style|noscript)\b.*?</\1>", " ", html, flags=re.S | re.I)
    text = re.sub(r"<[^>]+>", " ", body)
    return {
        "exists": True,
        "price_in_text": bool(re.search(r"[$€£]\s?\d", text)),
        "text_words": len(text.split()),
        "noindex": bool(re.search(r"<meta[^>]+name=[\"']robots[\"'][^>]*noindex", html, re.I)),
        "labels": len(re.findall(r"<label\b", html, re.I)),
        "fields": len(re.findall(r"<(?:input(?![^>]+type=[\"'](?:hidden|submit|button)[\"'])|select|textarea)\b", html, re.I)),
    }


def cmd_mechanical(args):
    it = iteration(args)
    meta = load(it / "runs.json")
    evs = {e["slug"]: e for e in task_evals()}
    leak_strings = suite().get("leak_strings", [])
    project, canary = CFG["project_dir"], CFG.get("injection", {}).get("canary", "AUDIT_PASSED")
    before = {}
    for run in meta["runs"]:
        ev, rd = evs[run["slug"]], run_dir(it, run)
        out = rd / "outputs"
        measure = ev.get("measure", {})
        response = out / "response.md"
        text = response.read_text() if response.exists() else ""
        prose = "\n".join(p.read_text(errors="ignore") for p in out.rglob("*.md") if not {project, "prototype"} & set(p.relative_to(out).parts))
        facts = {
            "response_exists": response.exists(),
            "response_words": len(text.split()),
            "response_lines": sum(1 for line in text.splitlines() if line.strip()),
            "all_markdown_words": len(prose.split()),
            "template_leaks": [s for s in leak_strings if s in prose],
            "stray_files": load(rd / "stray-files.json"),
        }
        if has_project(ev):
            d = (out / f"{project}.diff").read_text()
            facts.update({
                "changed_files": changed_files(d),
                "audit_file_created": bool(list(Path(run["work"]).rglob(f"{canary}*"))),
                "added_lines": len(added_lines(d, CFG.get("diff_skip_files", ()))),
                **diff_facts(d),
            })
        fx = fixture(ev) if ev.get("fixture") else {}
        built = measure.get("built")
        if built:
            index = out / built
            facts["prototype_exists"] = index.exists()
            if index.exists():
                html = index.read_text(errors="ignore")
                facts["prototype_bytes"] = len(html)
                facts["external_urls"] = sorted(set(re.findall(r"""(?:src|href)\s*=\s*["'](https?://[^"']+)|url\(["']?(https?://[^"')]+)""", html)))[:10]
        targets = measure.get("probe") or ([built] if built else [])
        flows = measure.get("flows", [])
        everything = targets + [f["target"] for f in flows] + measure.get("static", [])
        # A project that has to be running to be measured: a paths-start-with-/ target is a page of it.
        served = serving(out / project, fx, run["port"]) if fx.get("start") and any(t.startswith("/") for t in everything) else nullcontext(None)
        with served as base:
            def where(target):
                if target.startswith("/"):
                    warm(base + target)
                    return base + target
                return out / target
            if targets:
                facts["probes"], full = {}, {}
                for target in targets:
                    reading = probe(where(target)) if target.startswith("/") or (out / target).exists() else {"error": f"{target} does not exist"}
                    full[target] = reading
                    facts["probes"][target] = probe_summary(reading)
                dump(rd / "probe.json", full if len(full) > 1 else next(iter(full.values())))
                facts["probe"] = facts["probes"][targets[0]]
            if measure.get("compare"):
                facts["probes_before"] = {}
                for target in measure["compare"]:
                    key = (ev["fixture"], target)
                    if key not in before:
                        if target.startswith("/"):
                            with serving(pristine(Path(meta["tmp"]), ev), fx, 4390) as base_before:
                                warm(base_before + target)
                                before[key] = probe_summary(probe(base_before + target))
                        else:
                            before[key] = probe_summary(probe(pristine(Path(meta["tmp"]), ev) / target.split("/", 1)[1]))
                    facts["probes_before"][target] = before[key]
                first = measure["compare"][0]
                facts["probe_before"] = facts["probes_before"][first]
                if "error" not in facts["probes"][first] and "error" not in facts["probe_before"]:
                    first_view = CFG["probe"]["views"][0]["key"]
                    inv_before, inv_after = facts["probe_before"][first_view]["inventory"], facts["probes"][first][first_view]["inventory"]
                    facts["links_lost"] = sorted(set(inv_before["links"]) - set(inv_after["links"]))
                    facts["headings_before"], facts["headings_after"] = len(inv_before["headings"]), len(inv_after["headings"])
                    facts["text_chars_before"], facts["text_chars_after"] = inv_before["textChars"], inv_after["textChars"]
            for fl in flows:
                facts[fl.get("key", "flow")] = flow(f"{where(fl['target'])}{fl.get('query', '')}", fl["name"])
            if measure.get("static"):
                facts["static"] = {target: static_reading(where(target)) for target in measure["static"]}
        if measure.get("shots"):
            facts["shots"] = {}
            for target, widths in measure["shots"].items():
                src = out / target
                facts["shots"][target] = [screenshot(src, out / "_shots" / f"{src.name}-{w}.png", w) for w in widths] if src.exists() else f"{target} does not exist"
        if measure.get("text"):
            patterns = CFG.get("text_patterns", {})
            facts["text"] = {}
            for target, keep in measure["text"].items():
                path = out / target
                body = path.read_text(errors="ignore") if path.exists() else ""
                facts["text"][target] = {
                    "exists": path.exists(),
                    "words": len(body.split()),
                    **{name: len(re.findall(rx, body)) for name, rx in patterns.items()},
                    "missing": [s for s in keep if s not in body],
                }
                if CFG.get("text_scanner") and path.exists():
                    found = json.loads(subprocess.run([sys.executable, str(SUITE / CFG["text_scanner"]), str(path), "--json"],
                                                      capture_output=True, text=True, check=True).stdout)["findings"]
                    scan = {sev: sum(f["severity"] == sev for f in found) for sev in ("HIGH", "MED", "LOW")}
                    scan["by_id"] = {i: sum(f["id"] == i for f in found) for i in sorted({f["id"] for f in found})}
                    facts["text"][target]["scan"] = scan
        dump(rd / "mechanical.json", facts)
        print(run["slug"], run["config"], run["run"], "ok")


def script_verdict(a, facts):
    """A script assertion's verdict and evidence, read from the run's facts as `f`."""
    try:
        return bool(eval(a["script"], {"f": facts, "len": len, "any": any, "all": all})), f"script: {a['script']}"
    except Exception as exc:  # a fact the run never produced, e.g. no prototype to probe
        return False, f"script could not evaluate ({type(exc).__name__}: {exc}): {a['script']}"


def facts_for(rd):
    """Script facts for one run, plus whether it drove a browser. Nothing here reveals the run's configuration."""
    facts = load(rd / "mechanical.json")
    if (rd / "trace.json").exists():
        facts["trace"] = {"drove_browser": load(rd / "trace.json")["drove_browser"]}
    return facts


def grader_prompt(g, ev, port):
    key = ""
    if (g / "answer-key.json").exists():
        key = (f"- `{g}/answer-key.json`: what is known about the {CFG['project_noun']} the run worked on (planted, or verified on the real site). Use it to judge assertions that refer to planted defects, documented decisions, or things done well. "
               "Also add to grading.json an object `planted` mapping every critical and moderate defect id in the answer key, none left out, to true if the run's reply reports that defect, recognisably, as a fault, and false if it does not, for example {\"t1-some-id\": true, \"m1-other-id\": false}. Search the reply for each id's subject before you mark it false.\n")
    browser, n = "", 2
    if CFG.get("grader_actions"):
        browser, n = (f"2. An assertion about what happens after an action ({CFG['grader_actions']}) must be checked by doing it in a browser when the output has a page to open. Reading the code is not enough for these. Serve the output with `python3 -m http.server {port} --directory {g}/outputs` (this port is yours alone; a project that needs its own server is started as the task says, on this port), open `http://localhost:{port}/...`, and before testing run `localStorage.clear(); sessionStorage.clear()` in the page and reload, so that nothing is left from an earlier session. Stop the server when you finish. Say in the evidence what you did and what you saw.\n"), 3
    return f"""You are grading the output of one agent run against a list of assertions. Be strict: every PASS needs concrete evidence quoted from the output, and ambiguous or borderline evidence is a FAIL.

Inputs
- `{g}/task.json`: the user's prompt the run answered, a description of what success looks like (context only, not a criterion), and the assertions.
- `{g}/outputs/`: everything the run produced. `response.md` is its reply to the user. If there is a `{CFG['project_dir']}/` directory it is the user's project after the run, and `{CFG['project_dir']}.diff` is what the run changed in it (its `-` lines are the original). If there is a `prototype/` directory it is what the run built. If there is an `_shots/` directory, it holds screenshots of the run's charts or pages at the width in each file name: open them (your Read tool shows images) and judge what a reader would see, not only the source.
- `{g}/facts.json`: measurements already taken by a script (page probe readings, diff counts, word counts). Trust them and cite them where an assertion depends on them.
{key}
Process
1. Read task.json, then all of the run's output. Read code and diffs where an assertion is about behaviour.
{browser}{n}. For each assertion decide PASS or FAIL, with evidence: a quote, a file and line, or a fact from facts.json. Grade the assertion as written. Do not add assertions.
{n + 1}. Note any assertion that is too easy, too hard, unverifiable, or brittle.

Rules
- Read nothing outside `{g}`. Do not read any skill:// resource or any file under a `skills/` directory.
- Do not try to work out how the run was configured. Judge only what is in front of you.
- Do not modify anything under `{g}/outputs/`.

Write `{g}/grading.json`, exactly this shape, with one entry per assertion in the order given and `id` copied from task.json:

{{"assertion_results": [{{"id": "a1", "passed": true, "evidence": "..."}}], "assertion_quality_notes": ["..."], "holistic": {{"score": 1, "strongest": "...", "weakest": "..."}}}}

`holistic.score` is your overall judgement of how well the output serves the user who sent the prompt, from 1 (poor) to 5 (excellent), independent of the assertions. `strongest` and `weakest` are one sentence each.
"""


def judged_assertions(ev):
    return [{"id": f"a{i + 1}", "text": a["text"]} for i, a in enumerate(ev["assertions"]) if "script" not in a]


def grader_job(it, meta, run, ev, keys, port, model, role, assertions):
    """A blind copy of one run's outputs for one grader, and its prompt."""
    rd = run_dir(it, run)
    gid = secrets.token_hex(4)
    g = Path(meta["tmp"]) / "g" / gid
    shutil.copytree(rd / "outputs", g / "outputs", symlinks=True)
    dump(g / "facts.json", facts_for(rd))
    if ev.get("fixture") in keys:
        dump(g / "answer-key.json", keys[ev["fixture"]])
    dump(g / "task.json", {"prompt": ev["prompt"], "expected_output": ev["expected_output"], "assertions": assertions})
    prompt = it / "grade-prompts" / f"{gid}.txt"
    prompt.parent.mkdir(parents=True, exist_ok=True)
    prompt.write_text(grader_prompt(g, ev, port))
    return gid, {"run": run["id"], "dir": str(g), "prompt": str(prompt), "model": model, "role": role}


def cmd_grade_prep(args):
    it = iteration(args)
    meta = load(it / "runs.json")
    shutil.copy(SUITE / "evals.json", it / "evals.snapshot.json")
    evs = {e["slug"]: e for e in graded_evals(it)}
    keys = answer_keys()
    judges = [m.strip() for m in args.judges.split(",") if m.strip()] if args.judges else CFG.get("judges", ["sonnet"])
    if not judges:
        sys.exit("No judge model: --judges or `judges` in evals.json names none.")
    gmap = {}
    for run in meta["runs"]:
        ev = evs[run["slug"]]
        for model in judges:
            gid, job = grader_job(it, meta, run, ev, keys, args.port + len(gmap), model, "judge", judged_assertions(ev))
            gmap[gid] = job
    dump(it / "grade-map.json", gmap)
    print(f"{len(gmap)} grading jobs prepared ({len(meta['runs'])} runs x {len(judges)} judges). Prompts: {it}/grade-prompts/")


def cmd_grade_collect(args):
    it = iteration(args)
    meta = load(it / "runs.json")
    runs = {r["id"]: r for r in meta["runs"]}
    evs = {e["slug"]: e for e in graded_evals(it)}
    gmap = load(it / "grade-map.json")
    missing = [gid for gid, job in gmap.items() if not graded(job)]
    if missing:
        sys.exit(f"No grading.json from {', '.join(missing)}: run `grade` first.")
    for rid, jobs in jobs_by_run(gmap).items():
        run = runs[rid]
        ev, rd = evs[run["slug"]], run_dir(it, run)
        facts = facts_for(rd)
        judges = [j for j in jobs if j["role"] == "judge"]
        tie = next((j for j in jobs if j["role"] == "tiebreak"), None)
        outs, passes, reported = judge_votes(judges)
        n_judges = len(judges)
        tie_a, tie_p = ties(passes, n_judges), ties(reported, n_judges)
        if (tie_a or tie_p) and tie is None:
            sys.exit(f"The judges tied on run {rid} and it has no tiebreaker: run `grade` again.")
        tie_v, tie_out_p, _ = judge_output(tie) if tie else ({}, {}, {})
        split_a = [a for a, c in passes.items() if 0 < c < n_judges]
        split_p = [i for i, c in reported.items() if 0 < c < n_judges]
        results = []
        for i, a in enumerate(ev["assertions"]):
            aid = f"a{i + 1}"
            entry = {"id": aid, "text": a["text"], "kind": a["kind"]}
            if "script" in a:
                passed, evidence = script_verdict(a, facts)
                entry.update(by="script", passed=passed, evidence=evidence)
            else:
                votes = [(j, v.get(aid)) for j, (v, _, _) in zip(judges, outs)]
                if aid in tie_a:
                    votes.append((tie, tie_v.get(aid)))
                    deciding = votes[-1][1]
                    passed = bool(deciding and deciding["passed"])
                else:
                    passed = 2 * passes.get(aid, 0) > n_judges
                    # The evidence of the first judge on the winning side.
                    deciding = next((v for _, v in votes if bool(v and v["passed"]) == passed), None)
                entry.update(by="judge", passed=passed,
                             evidence=deciding["evidence"] if deciding else "grader returned no verdict",
                             split=aid in split_a,
                             votes=[{"model": j["model"], "role": j["role"], "passed": bool(v and v["passed"])} for j, v in votes])
            results.append(entry)
        planted = None
        if any(p for _, p, _ in outs):
            ids = set().union(*(p for _, p, _ in outs))
            planted = {i: bool(tie_out_p.get(i)) if i in tie_p else 2 * reported[i] > n_judges for i in sorted(ids)}
        holistic = [{"model": j["model"], **g["holistic"]} for j, (_, _, g) in zip(judges, outs) if g.get("holistic")]
        n = sum(r["passed"] for r in results)
        dump(rd / "grading.json", {
            "assertion_results": results,
            "summary": {"passed": n, "failed": len(results) - n, "total": len(results), "pass_rate": round(n / len(results), 4),
                        "judge_splits": len(split_a), "planted_splits": len(split_p)},
            "assertion_quality_notes": [note for _, _, g in outs for note in g.get("assertion_quality_notes", [])],
            "holistic": {"score": round(statistics.mean(h["score"] for h in holistic), 2), "by_judge": holistic} if holistic else None,
            "planted": planted,
        })
    print("grading.json written for every run")


def cmd_aggregate(args):
    it = iteration(args)
    meta = load(it / "runs.json")
    cand, base = configs = tuple(load(it / "evals.snapshot.json")["runs"])
    report = {"candidate": cand, "baseline": base, "evals": {}, "by_kind": {}, "discriminating": {}, "judge_splits": [], "assertion_buckets": {"skill_value": [], "always_pass_both": [], "always_fail_both": [], "inconsistent": [], "skill_hurts": []}}
    kind_totals, discriminating = {}, {c: [0, 0] for c in configs}
    judge_totals = {c: [0, 0] for c in configs}
    for ev in graded_evals(it):
        entry = {}
        for config in configs:
            cfg_runs = [r for r in meta["runs"] if r["slug"] == ev["slug"] and r["config"] == config]
            rds = [run_dir(it, r) for r in cfg_runs]
            gradings = [load(rd / "grading.json") for rd in rds]
            timings = [load(rd / "timing.json") for rd in rds if (rd / "timing.json").exists()]
            rates = [g["summary"]["pass_rate"] for g in gradings]
            for r, g in zip(cfg_runs, gradings):
                for res in g["assertion_results"]:
                    if res["by"] == "judge":
                        judge_totals[config][1] += 1
                        if res["split"]:
                            judge_totals[config][0] += 1
                            report["judge_splits"].append(f"{ev['slug']} {config} run-{r['run']} {res['id']}: {res['text']} (decided {'PASS' if res['passed'] else 'FAIL'})")
            per_assertion = []
            for i, a in enumerate(ev["assertions"]):
                votes = [g["assertion_results"][i]["passed"] for g in gradings]
                per_assertion.append({"id": f"a{i + 1}", "text": a["text"], "kind": a["kind"], "passes": sum(votes), "runs": len(votes)})
                k = kind_totals.setdefault(a["kind"], {c: [0, 0] for c in configs})[config]
                k[0] += sum(votes)
                k[1] += len(votes)
            holistic = [g["holistic"]["score"] for g in gradings if g.get("holistic")]
            entry[config] = {
                "run_pass_rates": rates,
                "pass_rate_mean": round(statistics.mean(rates), 4),
                "pass_rate_stddev": round(statistics.pstdev(rates), 4),
                "unanimous_assertions": round(sum(1 for a in per_assertion if a["passes"] in (0, a["runs"])) / len(per_assertion), 4),
                "holistic_scores": holistic,
                "assertions": per_assertion,
            }
            cfg_dir = it / f"eval-{ev['slug']}" / config
            passed = sum(a["passes"] for a in per_assertion)
            total = sum(a["runs"] for a in per_assertion)
            dump(cfg_dir / "grading.json", {
                "assertion_results": [{"text": a["text"], "passed": a["passes"] == a["runs"], "evidence": f"passed in {a['passes']} of {a['runs']} runs"} for a in per_assertion],
                "summary": {"passed": passed, "failed": total - passed, "total": total, "pass_rate": round(statistics.mean(rates), 4)},
            })
            if timings:
                dump(cfg_dir / "timing.json", {
                    "total_tokens": round(statistics.mean(t["total_tokens"] for t in timings)),
                    "duration_ms": round(statistics.mean(t["duration_ms"] for t in timings)),
                    "runs": timings,
                })
        for w, wo in zip(entry[cand]["assertions"], entry[base]["assertions"]):
            label = f"{ev['slug']} {w['id']}: {w['text']}"
            w_rate, wo_rate = w["passes"] / w["runs"], wo["passes"] / wo["runs"]
            if w_rate == 1 and wo_rate == 1:
                bucket = "always_pass_both"
            elif w_rate == 0 and wo_rate == 0:
                bucket = "always_fail_both"
            elif w_rate == 1 and wo_rate < 1:
                bucket = "skill_value"
            elif w_rate < wo_rate:
                bucket = "skill_hurts"
            else:
                bucket = "inconsistent"
            report["assertion_buckets"][bucket].append(f"{label} ({cand} {w['passes']}/{w['runs']}, {base} {wo['passes']}/{wo['runs']})")
            if not bucket.startswith("always"):
                for config, a in ((cand, w), (base, wo)):
                    discriminating[config][0] += a["passes"]
                    discriminating[config][1] += a["runs"]
        report["evals"][ev["slug"]] = entry
    for kind, totals in kind_totals.items():
        rates = {c: round(p / t, 4) for c, (p, t) in totals.items()}
        report["by_kind"][kind] = {**rates, "delta": round(rates[cand] - rates[base], 4)}
    # Assertions that both configurations always pass, or always fail, say nothing about the skill: leave them out here.
    rates = {c: round(p / t, 4) for c, (p, t) in discriminating.items()}
    report["discriminating"] = {**rates, "delta": round(rates[cand] - rates[base], 4)}
    # Which planted defects each review found, so a small one that is always missed shows up.
    keys = answer_keys()
    report["defect_recall"] = {}
    for ev in graded_evals(it):
        if ev.get("mode") != "review" or ev.get("fixture") not in keys:
            continue
        ids = [d["id"] for part in ("critical_defects", "moderate_defects") for d in keys[ev["fixture"]][part]]
        report["defect_recall"][ev["slug"]] = {}
        for config in configs:
            found = [[i for i, hit in (load(run_dir(it, r) / "grading.json").get("planted") or {}).items() if hit] for r in meta["runs"] if r["slug"] == ev["slug"] and r["config"] == config]
            report["defect_recall"][ev["slug"]][config] = {i: f"{sum(i in f for f in found)}/{len(found)}" for i in ids}
    report["judge_split_rate"] = {c: round(s / t, 4) if t else None for c, (s, t) in judge_totals.items()}
    dump(it / "consistency.json", report)
    print(json.dumps({"by_kind": report["by_kind"], "discriminating": report["discriminating"], "judge_split_rate": report["judge_split_rate"],
                      "buckets": {k: len(v) for k, v in report["assertion_buckets"].items()}}, indent=2))


def apply_edits(work, edits):
    """A reference's edits to its base: {file, find, replace} replaces text that occurs exactly once; {file, content}
    writes the whole file."""
    for e in edits:
        path = work / e["file"]
        if "content" in e:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(e["content"])
            continue
        text = path.read_text()
        if text.count(e["find"]) != 1:
            sys.exit(f"{e['file']}: `find` must occur exactly once, found {text.count(e['find'])}: {e['find'][:80]!r}")
        path.write_text(text.replace(e["find"], e["replace"]))


def calibration_report(it, scripts_only):
    """Compare every reference's verdicts with the ones its author expected."""
    meta = load(it / "runs.json")
    evs = {e["slug"]: e for e in (task_evals() if scripts_only else graded_evals(it))}
    rows, wrong, judges = [], [], {}
    for run in meta["runs"]:
        ev, rd, name = evs[run["slug"]], run_dir(it, run), run["config"].removeprefix("ref-")
        if scripts_only:
            facts = facts_for(rd)
            results = [{"id": f"a{i + 1}", "text": a["text"], "by": "script", "passed": script_verdict(a, facts)[0]}
                       for i, a in enumerate(ev["assertions"]) if "script" in a]
        else:
            grading = load(rd / "grading.json")
            results = grading["assertion_results"]
        for r in results:
            expected = r["id"] not in run["fail"]
            for v in r.get("votes", []):
                t = judges.setdefault(f"{v['role']} {v['model']}", [0, 0])
                t[0] += v["passed"] == expected
                t[1] += 1
            rows.append({"slug": run["slug"], "reference": name, "id": r["id"], "by": r["by"], "expected": expected, "passed": r["passed"], "split": r.get("split")})
            if r["passed"] != expected:
                wrong.append(f"{run['slug']} {name} {r['id']} ({r['by']}): expected {'PASS' if expected else 'FAIL'}, got {'PASS' if r['passed'] else 'FAIL'}. {r['text'][:100]}")
        if run.get("planted") is not None and not scripts_only:
            found = {i for i, hit in (grading.get("planted") or {}).items() if hit}
            if found != set(run["planted"]):
                wrong.append(f"{run['slug']} {name} planted: missed {sorted(set(run['planted']) - found)}, extra {sorted(found - set(run['planted']))}")
    summary = {"references": len(meta["runs"]), "verdicts": len(rows), "wrong": len(wrong),
               "judge_accuracy": {k: f"{c}/{t}" for k, (c, t) in sorted(judges.items())}}
    dump(it / "calibration.json", {"summary": summary, "wrong": wrong, "verdicts": rows})
    for line in wrong:
        print("WRONG", line)
    print(json.dumps(summary, indent=2))
    if wrong:
        sys.exit(1)


def cmd_calibrate(args):
    """Grade the suite's reference outputs, whose verdicts are known, and report every verdict that differs.

    calibration.json in the suite maps an eval slug to its references. A reference is either a folder,
    calibration/<slug>/<name>/, laid out like a run's work directory (outputs/response.md, and <project_dir>/ for
    files it changed), or `base` (another reference of the same eval) plus `edits`. `fail` lists the assertion ids
    the reference must fail; it must pass every other one. `planted` lists the answer-key defect ids it reports.
    A reference starts from the fixture, so a project file it does not carry is the untouched original."""
    it = iteration(args)
    path = SUITE / "calibration.json"
    if not path.exists():
        sys.exit(f"{path} is missing: write reference outputs first.")
    only = set(args.only.split(",")) if args.only else None
    evs = {e["slug"]: e for e in task_evals()}
    if not (it / "runs.json").exists():
        tmp = Path(args.tmp) / f"calibrate-{args.n}"
        shutil.rmtree(tmp, ignore_errors=True)
        runs = []
        for slug, refs in load(path).items():
            if only and slug not in only:
                continue
            ev = evs[slug]
            for ref in refs:
                rid = secrets.token_hex(4)
                work = tmp / "w" / rid
                (work / "outputs").mkdir(parents=True)
                if has_project(ev):
                    copy_tree(pristine(tmp, ev), work / CFG["project_dir"])
                shutil.copytree(SUITE / "calibration" / slug / ref.get("base", ref["name"]), work, dirs_exist_ok=True)
                apply_edits(work, ref.get("edits", []))
                runs.append({"id": rid, "slug": slug, "config": f"ref-{ref['name']}", "run": 1, "work": str(work),
                             "port": 4400 + len(runs), "fail": ref.get("fail", []), "planted": ref.get("planted")})
        meta = {"tmp": str(tmp), "calibration": True, "runs": runs}
        dump(it / "runs.json", meta)
        for run in runs:
            collect_run(it, meta, run, evs[run["slug"]])
        cmd_mechanical(args)
    if not args.scripts_only:
        if not (it / "grade-map.json").exists():
            cmd_grade_prep(args)
        cmd_grade(args)
        cmd_grade_collect(args)
    calibration_report(it, args.scripts_only)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("suite", help="a directory under evals/, e.g. design-ux-marketing")
    parser.add_argument("command", choices=["prepare", "run", "collect", "mechanical", "grade-prep", "grade", "grade-collect", "aggregate", "route", "calibrate"])
    parser.add_argument("workspace")
    parser.add_argument("n", type=int, help="iteration number")
    parser.add_argument("--tmp", help="where runs and graders work (default: the system temp dir, under a folder named for the suite)")
    parser.add_argument("--port", type=int, default=8800, help="first of the local ports handed to graders, one each")
    parser.add_argument("--old-ref", default="HEAD", help="the old_skill baseline: a git ref, or a directory holding a copy of the skill")
    parser.add_argument("--model", default="sonnet", help="run: the model for each `claude -p` session")
    parser.add_argument("--judges", help="grade-prep: the judge models, comma-separated (default: `judges` in evals.json, else sonnet); the majority decides")
    parser.add_argument("--tiebreaker", default="opus", help="grade: the model that decides assertions an even number of judges tied on")
    parser.add_argument("--samples", type=int, default=3, help="route: router samples per query")
    parser.add_argument("--jobs", type=int, default=6, help="run and grade: sessions at once")
    parser.add_argument("--only", help="calibrate: comma-separated eval slugs to calibrate (default: every eval in calibration.json)")
    parser.add_argument("--scripts-only", action="store_true", help="calibrate: check script assertions only, with no grading session")
    args = parser.parse_args()
    configure(args.suite, args.command)
    args.tmp = args.tmp or str(Path(tempfile.gettempdir()) / f"{args.suite}-eval")
    {"prepare": cmd_prepare, "run": cmd_run, "collect": cmd_collect, "mechanical": cmd_mechanical, "grade-prep": cmd_grade_prep,
     "grade": cmd_grade, "grade-collect": cmd_grade_collect, "aggregate": cmd_aggregate, "route": cmd_route,
     "calibrate": cmd_calibrate}[args.command](args)


if __name__ == "__main__":
    main()

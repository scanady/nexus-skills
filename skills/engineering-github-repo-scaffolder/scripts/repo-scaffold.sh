#!/usr/bin/env bash
# repo-scaffold.sh — Create the starter shell for a new repository.
#
# Usage: ./repo-scaffold.sh [OPTIONS]
# See ./repo-scaffold.sh --help for full options.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE_DIR="$SCRIPT_DIR/../assets/starter"
COMMON_SKILLS_FILE="$SCRIPT_DIR/../assets/common-skills.txt"

# shellcheck source=_lib/validators.sh
source "$SCRIPT_DIR/_lib/validators.sh"

# ── Defaults ──────────────────────────────────────────────────────────────────
target_path="$(pwd)"
project_name=""
dry_run=false
force=false
install_common_skills=true
skills_source_url="https://github.com/scanady/nexus-skills.git"
skills_source_ref="main"
apply_shared_standards=false
standards_source_url=""
standards_source_ref=""
confirm_sync_sha256=""

# ── Usage ─────────────────────────────────────────────────────────────────────
usage() {
    cat <<EOF
Usage: $(basename "$0") [OPTIONS]

Scaffold the starter shell for a new repository.

OPTIONS:
  -t, --target-path <path>    Target directory (default: current directory)
  -n, --project-name <name>   Project name for stubs (default: directory name)
  -d, --dry-run               Show what would be created without writing files
  -f, --force                 Overwrite files that already exist
      --update-existing       Update existing scaffold artifacts and common skills
      --skip-common-skills    Do not install common skills into .agents/skills
      --skills-source-url <url>  Git repository for common skills
      --skills-source-ref <ref>  Git branch, tag, or commit for common skills
      --apply-shared-standards   Fetch shared standards from --standards-source-url and run its sync script
                                 (opt in; the script is shown first and runs only after confirmation)
      --standards-source-url <url>  Git repository you supply that holds the shared standards (no default)
      --standards-source-ref <sha>  Full 40-character commit SHA to fetch (branches and tags are refused)
      --confirm-sync-script-sha256 <hash>  SHA-256 of the sync script you reviewed; without it the script is not run
  -h, --help                  Show this help message

EXAMPLES:
  $(basename "$0") -t /path/to/new-repo -n "my-project"
  $(basename "$0") --dry-run
EOF
}

# ── Argument parsing ──────────────────────────────────────────────────────────
while [[ $# -gt 0 ]]; do
    case "$1" in
        -t|--target-path)   target_path="$2"; shift 2 ;;
        -n|--project-name)  project_name="$2"; shift 2 ;;
        -d|--dry-run)       dry_run=true; shift ;;
        -f|--force)         force=true; shift ;;
        --update-existing)  force=true; shift ;;
        --skip-common-skills) install_common_skills=false; shift ;;
        --skills-source-url) skills_source_url="$2"; shift 2 ;;
        --skills-source-ref) skills_source_ref="$2"; shift 2 ;;
        --apply-shared-standards) apply_shared_standards=true; shift ;;
        --standards-source-url) standards_source_url="$2"; shift 2 ;;
        --standards-source-ref) standards_source_ref="$2"; shift 2 ;;
        --confirm-sync-script-sha256) confirm_sync_sha256="$2"; shift 2 ;;
        -h|--help)          usage; exit 0 ;;
        *) echo "Unknown option: $1" >&2; usage; exit 1 ;;
    esac
done

if [[ -z "$project_name" ]]; then
    if [[ -d "$target_path" ]]; then
        project_name="$(basename "$(cd "$target_path" && pwd)")"
    else
        project_name="$(basename "$target_path")"
    fi
fi

# ── Header ────────────────────────────────────────────────────────────────────
echo "Repository Scaffold"
echo "==================="
echo "Target  : $target_path"
echo "Project : $project_name"
if [[ "$dry_run" == true ]]; then echo "[DRY RUN]"; fi
echo ""

# ── Write template helper ────────────────────────────────────────────────────
created=0
skipped=0
warnings=0

write_template() {
    local template_rel_path="$1"
    local rel_path="${template_rel_path//\{project-name\}/$project_name}"
    local full_path="$target_path/$rel_path"
    local template_path="$TEMPLATE_DIR/$template_rel_path"
    local was_existing=false

    [[ -f "$full_path" ]] && was_existing=true

    local content
    if [[ ! -f "$template_path" ]]; then
        echo "  X  Missing template: $template_rel_path" >&2
        return 1
    fi

    content="$(cat "$template_path")"
    content="${content//\{Project Name\}/$project_name}"
    content="${content//\{project-name\}/$project_name}"

    if [[ "$was_existing" == true && "$force" == false ]]; then
        echo "  -- Skip (exists) : $rel_path"
        skipped=$((skipped + 1))
        return 0
    fi

    if [[ "$dry_run" == true ]]; then
        if [[ "$was_existing" == true ]]; then
            echo "  >> Overwrite     : $rel_path"
        else
            echo "  >> Create        : $rel_path"
        fi
        created=$((created + 1))
        return 0
    fi

    local dir
    dir="$(dirname "$full_path")"
    mkdir -p "$dir"

    printf '%s\n' "$content" > "$full_path"

    if [[ "$was_existing" == true ]]; then
        echo "  OK Overwrote     : $rel_path"
    else
        echo "  OK Created       : $rel_path"
    fi
    created=$((created + 1))
}

read_common_skills() {
    while IFS= read -r skill || [[ -n "$skill" ]]; do
        skill="${skill%%#*}"
        skill="$(printf '%s' "$skill" | xargs)"
        [[ -z "$skill" ]] && continue
        printf '%s\n' "$skill"
    done < "$COMMON_SKILLS_FILE"
}

install_common_skill_set() {
    if [[ "$install_common_skills" == false ]]; then
        echo "  -- Skip common skills"
        return 0
    fi

    if [[ ! -f "$COMMON_SKILLS_FILE" ]]; then
        echo "  !! Common skills list missing: $COMMON_SKILLS_FILE" >&2
        warnings=$((warnings + 1))
        return 0
    fi

    local skills=()
    while IFS= read -r skill; do
        skills+=("$skill")
    done < <(read_common_skills)

    if [[ ${#skills[@]} -eq 0 ]]; then
        echo "  -- No common skills configured"
        return 0
    fi

    if [[ "$dry_run" == true ]]; then
        echo "  >> Install common skills from $skills_source_url#$skills_source_ref"
        for skill in "${skills[@]}"; do
            echo "     - .agents/skills/$skill"
        done
        return 0
    fi

    if ! command -v git >/dev/null 2>&1; then
        echo "  !! git is required to install common skills" >&2
        warnings=$((warnings + 1))
        return 0
    fi

    local temp_dir
    temp_dir="$(mktemp -d)"
    if ! git clone --depth 1 --branch "$skills_source_ref" "$skills_source_url" "$temp_dir" >/dev/null 2>&1; then
        echo "  !! Failed to clone common skills source: $skills_source_url#$skills_source_ref" >&2
        rm -rf "$temp_dir"
        warnings=$((warnings + 1))
        return 0
    fi

    mkdir -p "$target_path/.agents/skills"

    local skill source_dir destination
    for skill in "${skills[@]}"; do
        source_dir="$temp_dir/skills/$skill"
        if [[ ! -d "$source_dir" ]]; then
            source_dir="$temp_dir/.agents/skills/$skill"
        fi

        if [[ ! -d "$source_dir" ]]; then
            echo "  !! Missing common skill in source: $skill" >&2
            warnings=$((warnings + 1))
            continue
        fi

        destination="$target_path/.agents/skills/$skill"
        if [[ -e "$destination" && "$force" == false ]]; then
            echo "  -- Skip (exists) : .agents/skills/$skill"
            skipped=$((skipped + 1))
            continue
        fi

        rm -rf "$destination"
        cp -R "$source_dir" "$destination"
        echo "  OK Installed     : .agents/skills/$skill"
        created=$((created + 1))
    done

    rm -rf "$temp_dir"
}

# Create .claude/skills -> ../.agents/skills so Claude Code discovers reusable skills.
create_claude_skills_link() {
    local link_path="$target_path/.claude/skills"
    local link_dir="$target_path/.claude"
    local target_rel="../.agents/skills"
    local link_display=".claude/skills"

    if [[ "$dry_run" == true ]]; then
        if [[ -L "$link_path" ]]; then
            echo "  -- Link exists   : $link_display -> $(readlink "$link_path")"
        else
            echo "  >> Symlink       : $link_display -> $target_rel"
        fi
        return 0
    fi

    mkdir -p "$link_dir"

    if [[ -L "$link_path" ]]; then
        local current_target
        current_target="$(readlink "$link_path")"
        if [[ "$current_target" == "$target_rel" ]]; then
            echo "  -- Skip (link)   : $link_display -> $target_rel"
            skipped=$((skipped + 1))
            return 0
        fi
        if [[ "$force" == true ]]; then
            rm -f "$link_path"
        else
            echo "  !! Existing link : $link_display -> $current_target (expected $target_rel); pass --force to replace" >&2
            warnings=$((warnings + 1))
            return 0
        fi
    elif [[ -e "$link_path" ]]; then
        if [[ "$force" == true ]]; then
            rm -rf "$link_path"
        else
            echo "  !! Path exists (not a symlink): $link_display; pass --force to replace" >&2
            warnings=$((warnings + 1))
            return 0
        fi
    fi

    if ln -s "$target_rel" "$link_path" 2>/dev/null; then
        echo "  OK Symlinked     : $link_display -> $target_rel"
        created=$((created + 1))
    else
        echo "  !! Failed to create symlink: $link_display" >&2
        warnings=$((warnings + 1))
    fi
}

sha256_of() {
    if command -v sha256sum >/dev/null 2>&1; then
        sha256sum "$1" | cut -d' ' -f1
    else
        shasum -a 256 "$1" | cut -d' ' -f1
    fi
}

# Shared standards are opt-in. The sync script comes from a repository the user names, so it is
# fetched at a pinned commit and run only after the user has reviewed it and passed its SHA-256
# with --confirm-sync-script-sha256. Without that confirmation the script is shown, not run.
apply_shared_standard_set() {
    if [[ "$apply_shared_standards" == false ]]; then
        echo "  -- Skip shared standards (opt in with --apply-shared-standards)"
        return 0
    fi

    if [[ -z "$standards_source_url" || -z "$standards_source_ref" ]]; then
        echo "  !! --apply-shared-standards needs --standards-source-url and --standards-source-ref (a full 40-character commit SHA)" >&2
        warnings=$((warnings + 1))
        return 0
    fi

    if [[ ! "$standards_source_ref" =~ ^[0-9a-f]{40}$ ]]; then
        echo "  !! --standards-source-ref must be a full 40-character commit SHA, not a branch or tag: $standards_source_ref" >&2
        warnings=$((warnings + 1))
        return 0
    fi

    if [[ "$dry_run" == true ]]; then
        echo "  >> Fetch shared standards from $standards_source_url at $standards_source_ref"
        echo "     - show scripts/sync-standards.sh and its SHA-256; run it only with --confirm-sync-script-sha256"
        return 0
    fi

    if ! command -v git >/dev/null 2>&1; then
        echo "  !! git is required to apply shared standards" >&2
        warnings=$((warnings + 1))
        return 0
    fi

    local temp_dir
    temp_dir="$(mktemp -d)"
    if ! { git -C "$temp_dir" init -q \
        && git -C "$temp_dir" remote add origin "$standards_source_url" \
        && git -C "$temp_dir" fetch -q --depth 1 origin "$standards_source_ref" \
        && git -C "$temp_dir" checkout -q FETCH_HEAD; } >/dev/null 2>&1; then
        echo "  !! Failed to fetch shared standards source: $standards_source_url at $standards_source_ref" >&2
        rm -rf "$temp_dir"
        warnings=$((warnings + 1))
        return 0
    fi

    local sh_sync="$temp_dir/scripts/sync-standards.sh"
    local ps_sync="$temp_dir/scripts/sync-standards.ps1"
    local sync_script="" runner=""

    if [[ -f "$sh_sync" ]]; then
        sync_script="$sh_sync"; runner="bash"
    elif [[ -f "$ps_sync" ]] && command -v pwsh >/dev/null 2>&1; then
        sync_script="$ps_sync"; runner="pwsh"
    else
        echo "  !! No sync script found in standards source (need scripts/sync-standards.sh, or scripts/sync-standards.ps1 with pwsh)" >&2
        rm -rf "$temp_dir"
        warnings=$((warnings + 1))
        return 0
    fi

    local actual_sha
    actual_sha="$(sha256_of "$sync_script")"

    if [[ -z "$confirm_sync_sha256" ]]; then
        echo "  !! Not run: confirmation needed. This script from $standards_source_url at $standards_source_ref would run on this machine."
        echo "     Script : ${sync_script#"$temp_dir"/}"
        echo "     SHA-256: $actual_sha"
        echo "     ---- script contents ----"
        cat "$sync_script"
        echo "     ---- end of script ----"
        echo "     After reviewing it, re-run with --confirm-sync-script-sha256 $actual_sha"
        rm -rf "$temp_dir"
        warnings=$((warnings + 1))
        return 0
    fi

    if [[ "$confirm_sync_sha256" != "$actual_sha" ]]; then
        echo "  !! Not run: --confirm-sync-script-sha256 does not match the fetched script ($actual_sha)" >&2
        rm -rf "$temp_dir"
        warnings=$((warnings + 1))
        return 0
    fi

    local sync_ok=false
    if [[ "$runner" == "bash" ]]; then
        if bash "$sync_script" --source "$temp_dir" --target-repo "$target_path"; then sync_ok=true; fi
    else
        if pwsh -NoProfile -File "$sync_script" -Source "$temp_dir" -TargetRepo "$target_path"; then sync_ok=true; fi
    fi

    if [[ "$sync_ok" == true ]]; then
        echo "  OK Applied       : shared standards"
    else
        echo "  !! Shared standards sync reported an error" >&2
        warnings=$((warnings + 1))
    fi

    rm -rf "$temp_dir"
}

# ── Starter templates ────────────────────────────────────────────────────────
write_template "README.md"
write_template "{project-name}.code-workspace"
write_template ".gitignore"
write_template ".agents/.gitkeep"
write_template ".agents/skills/.gitkeep"
write_template ".claude/CLAUDE.md"
write_template ".github/.gitkeep"
write_template "docs/.gitkeep"
write_template "docs/index.md"

# ── Common skills ────────────────────────────────────────────────────────────
install_common_skill_set

# ── Claude Code integration ──────────────────────────────────────────────────
# Runs after common skills so the link points at a populated target folder on first scaffold.
create_claude_skills_link

# ── Shared standards ─────────────────────────────────────────────────────────
# Runs after the starter shell so the sync tool creates AGENTS.md with the shared preamble on
# top of a directory that already has the .claude/CLAUDE.md shim pointing at it.
apply_shared_standard_set

# ── Summary ───────────────────────────────────────────────────────────────────
echo ""
echo "Created : $created"
echo "Skipped : $skipped"
echo "Warnings: $warnings"

if [[ "$dry_run" == false && $created -gt 0 ]]; then
    echo ""
    echo "Starter shell ready. Run repo-audit.sh to verify."
    echo "Add optional artifacts only when adoption triggers are met."
fi

exit 0

#!/usr/bin/env bash
# ==============================================================================
# That Explains It — Universal Suite Installer
# Supports: Antigravity (agy), Claude Code (~/.claude/skills), and Cursor (.cursor/rules)
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS_DIR="${SCRIPT_DIR}/skills"
COMMON_DIR="${SCRIPT_DIR}/common"
KIT_DIR="${SCRIPT_DIR}/kit"

# Terminal formatting
BOLD="\033[1m"
GREEN="\033[32m"
BLUE="\033[34m"
AMBER="\033[33m"
CYAN="\033[36m"
RESET="\033[0m"

log_info() { echo -e "${CYAN}ℹ${RESET} ${1}"; }
log_success() { echo -e "${GREEN}✓${RESET} ${1}"; }
log_warn() { echo -e "${AMBER}⚠${RESET} ${1}"; }
log_header() {
  echo -e "\n${BOLD}${BLUE}=== That Explains It: Skill Suite Installer ===${RESET}\n"
}

print_usage() {
  echo "Usage: ./install.sh [OPTION]"
  echo ""
  echo "Options:"
  echo "  --all       Install suite for all supported platforms (agy, Claude, Cursor)"
  echo "  --agy       Install skills into Antigravity (~/.gemini/config/skills, ~/.agents/skills, ~/.gemini/skills & ~/.gemini/antigravity-cli/skills)"
  echo "  --claude    Install skills into Claude Code (~/.claude/skills)"
  echo "  --cursor    Install rules into Cursor (~/.cursor/rules & local .cursor/rules)"
  echo "  --verify    Check status of installed skills across platforms"
  echo "  --help      Show this help message"
  echo ""
}

SKILLS=("explains-this" "machine" "isometric-ligne-claire-ui" "system-design" "data-structures-algorithms" "protocols-networks" "cloud-infrastructure" "ai-deep-learning")

# 1. Install for Antigravity (agy)
install_agy() {
  log_info "Installing skills for Antigravity (agy)..."
  local GEMINI_SKILLS_DIR="${HOME}/.gemini/skills"
  local AGY_CLI_SKILLS_DIR="${HOME}/.gemini/antigravity-cli/skills"
  local AGENTS_SKILLS_DIR="${HOME}/.agents/skills"
  local GEMINI_CONFIG_SKILLS_DIR="${HOME}/.gemini/config/skills"

  mkdir -p "${GEMINI_SKILLS_DIR}" "${AGY_CLI_SKILLS_DIR}" "${AGENTS_SKILLS_DIR}" "${GEMINI_CONFIG_SKILLS_DIR}"

  for skill in "${SKILLS[@]}"; do
    local src_skill="${SKILLS_DIR}/${skill}"
    if [[ ! -f "${src_skill}/SKILL.md" ]]; then
      log_warn "Skipping ${skill} (missing ${src_skill}/SKILL.md)"
      continue
    fi

    local target_gemini="${GEMINI_SKILLS_DIR}/${skill}"
    local target_agy="${AGY_CLI_SKILLS_DIR}/${skill}"
    local target_agents="${AGENTS_SKILLS_DIR}/${skill}"
    local target_config="${GEMINI_CONFIG_SKILLS_DIR}/${skill}"

    mkdir -p "${target_gemini}" "${target_agy}"
    cp -r "${src_skill}/"* "${target_gemini}/"
    cp -r "${src_skill}/"* "${target_agy}/"

    if [[ -d "${KIT_DIR}" ]]; then
      mkdir -p "${target_gemini}/kit" "${target_agy}/kit"
      cp -r "${KIT_DIR}/"* "${target_gemini}/kit/"
      cp -r "${KIT_DIR}/"* "${target_agy}/kit/"
    fi
    if [[ -d "${COMMON_DIR}" ]]; then
      mkdir -p "${target_gemini}/common" "${target_agy}/common"
      cp -r "${COMMON_DIR}/"* "${target_gemini}/common/"
      cp -r "${COMMON_DIR}/"* "${target_agy}/common/"
    fi

    # Symlink into ~/.agents/skills and ~/.gemini/config/skills so every agy session discovers them live
    rm -rf "${target_agents}" "${target_config}"
    ln -s "${src_skill}" "${target_agents}"
    ln -s "${target_agents}" "${target_config}"

    log_success "Installed & linked ${skill} across all agy skill directories"
  done

  # Install dedicated suite installer skill
  if [[ -f "${SKILLS_DIR}/installer/SKILL.md" ]]; then
    mkdir -p "${GEMINI_SKILLS_DIR}/that-explains-it-installer"
    cp -r "${SKILLS_DIR}/installer/"* "${GEMINI_SKILLS_DIR}/that-explains-it-installer/"
    rm -rf "${AGENTS_SKILLS_DIR}/that-explains-it-installer" "${GEMINI_CONFIG_SKILLS_DIR}/that-explains-it-installer"
    ln -s "${SKILLS_DIR}/installer" "${AGENTS_SKILLS_DIR}/that-explains-it-installer"
    ln -s "${AGENTS_SKILLS_DIR}/that-explains-it-installer" "${GEMINI_CONFIG_SKILLS_DIR}/that-explains-it-installer"
  fi
}

# 2. Install for Claude Code
install_claude() {
  log_info "Installing skills for Claude Code..."
  local CLAUDE_SKILLS_DIR="${HOME}/.claude/skills"
  mkdir -p "${CLAUDE_SKILLS_DIR}"

  for skill in "${SKILLS[@]}"; do
    local target="${CLAUDE_SKILLS_DIR}/${skill}"
    mkdir -p "${target}"
    cp -r "${SKILLS_DIR}/${skill}/"* "${target}/"
    
    mkdir -p "${target}/kit" "${target}/common"
    cp -r "${KIT_DIR}/"* "${target}/kit/"
    cp -r "${COMMON_DIR}/"* "${target}/common/"

    log_success "Installed ${skill} to ${target}"
  done
}

# 3. Install for Cursor IDE
install_cursor() {
  log_info "Installing rules for Cursor IDE..."
  local GLOBAL_CURSOR_DIR="${HOME}/.cursor/rules"
  local LOCAL_CURSOR_DIR="${SCRIPT_DIR}/.cursor/rules"

  mkdir -p "${GLOBAL_CURSOR_DIR}" "${LOCAL_CURSOR_DIR}"
  cp "${SCRIPT_DIR}/.cursor/rules/that-explains-it.mdc" "${GLOBAL_CURSOR_DIR}/"
  if [[ "$(pwd)" != "${SCRIPT_DIR}" ]]; then
    mkdir -p "$(pwd)/.cursor/rules"
    cp "${SCRIPT_DIR}/.cursor/rules/that-explains-it.mdc" "$(pwd)/.cursor/rules/"
  fi

  log_success "Installed Cursor rules to ${GLOBAL_CURSOR_DIR} and ${LOCAL_CURSOR_DIR}"
}

# 4. Verify Installation
verify_installation() {
  echo -e "\n${BOLD}--- Installation Verification ---${RESET}"
  
  echo -e "\n${BOLD}Antigravity Global (~/.gemini/config/skills & ~/.agents/skills):${RESET}"
  for skill in "${SKILLS[@]}"; do
    if [[ -f "${HOME}/.gemini/config/skills/${skill}/SKILL.md" && -f "${HOME}/.agents/skills/${skill}/SKILL.md" ]]; then
      echo -e "  ${GREEN}✓${RESET} ${skill}"
    else
      echo -e "  ${AMBER}✗${RESET} ${skill} (missing)"
    fi
  done

  echo -e "\n${BOLD}Antigravity CLI (~/.gemini/skills & ~/.gemini/antigravity-cli/skills):${RESET}"
  for skill in "${SKILLS[@]}"; do
    if [[ -f "${HOME}/.gemini/skills/${skill}/SKILL.md" && -f "${HOME}/.gemini/antigravity-cli/skills/${skill}/SKILL.md" ]]; then
      echo -e "  ${GREEN}✓${RESET} ${skill}"
    else
      echo -e "  ${AMBER}✗${RESET} ${skill} (missing)"
    fi
  done

  echo -e "\n${BOLD}Claude Code (~/.claude/skills):${RESET}"
  for skill in "${SKILLS[@]}"; do
    if [[ -f "${HOME}/.claude/skills/${skill}/SKILL.md" ]]; then
      echo -e "  ${GREEN}✓${RESET} ${skill}"
    else
      echo -e "  ${AMBER}✗${RESET} ${skill} (missing)"
    fi
  done

  echo -e "\n${BOLD}Cursor IDE:${RESET}"
  if [[ -f "${HOME}/.cursor/rules/that-explains-it.mdc" ]] || [[ -f "${SCRIPT_DIR}/.cursor/rules/that-explains-it.mdc" ]]; then
    echo -e "  ${GREEN}✓${RESET} that-explains-it.mdc"
  else
    echo -e "  ${AMBER}✗${RESET} Cursor rule not found"
  fi
  echo ""
}

# Main entry point
main() {
  log_header

  if [[ $# -eq 0 ]]; then
    install_agy
    install_claude
    install_cursor
    verify_installation
    exit 0
  fi

  case "${1}" in
    --all)
      install_agy
      install_claude
      install_cursor
      verify_installation
      ;;
    --agy)
      install_agy
      verify_installation
      ;;
    --claude)
      install_claude
      verify_installation
      ;;
    --cursor)
      install_cursor
      verify_installation
      ;;
    --verify)
      verify_installation
      ;;
    --help|-h)
      print_usage
      ;;
    *)
      echo "Unknown option: ${1}"
      print_usage
      exit 1
      ;;
  esac
}

main "$@"

#!/usr/bin/env bash
set -euo pipefail

TARGET_REPO="${TARGET_OWNER}/${EXT_NAME}"
SHORT_NAME="${EXT_NAME#gh-}"

if ! gh repo view "${TARGET_REPO}" --json name >/dev/null 2>&1; then
  echo "::error::Target repository ${TARGET_REPO} does not exist. Run provision-gh-extensions.yml first."
  exit 1
fi

# 1. Sync modular CHANGELOG.md to thin distribution repository (idempotent)
if [ -n "${CHANGELOG_FILE:-}" ] && [ -f "${CHANGELOG_FILE}" ]; then
  DESIRED_B64=$(base64 -w 0 "${CHANGELOG_FILE}")
  EXISTING_JSON=$(gh api "/repos/${TARGET_REPO}/contents/CHANGELOG.md" 2>/dev/null || true)
  EXISTING_SHA=""
  EXISTING_B64=""
  if [ -n "${EXISTING_JSON}" ]; then
    EXISTING_SHA=$(echo "${EXISTING_JSON}" | jq -r '.sha // empty')
    EXISTING_B64=$(echo "${EXISTING_JSON}" | jq -r '.content // empty' | tr -d '\n')
  fi
  if [ "${DESIRED_B64}" != "${EXISTING_B64}" ]; then
    if [ -n "${EXISTING_SHA}" ]; then
      gh api --method PUT "/repos/${TARGET_REPO}/contents/CHANGELOG.md" \
        -f message="chore(release): sync CHANGELOG.md for ${RELEASE_TAG} from ${SOURCE_REPO}" \
        -f content="${DESIRED_B64}" \
        -f sha="${EXISTING_SHA}" >/dev/null
    else
      gh api --method PUT "/repos/${TARGET_REPO}/contents/CHANGELOG.md" \
        -f message="chore(release): initialize CHANGELOG.md for ${RELEASE_TAG} from ${SOURCE_REPO}" \
        -f content="${DESIRED_B64}" >/dev/null
    fi
    echo "Synced CHANGELOG.md to ${TARGET_REPO}."
  else
    echo "CHANGELOG.md in ${TARGET_REPO} is already up to date."
  fi
fi

# 2. Collect precompiled binaries and per-extension checksums
shopt -s nullglob
ASSETS=()
for candidate in "${ARTIFACTS_DIR}/${EXT_NAME}-"*; do
  if [[ "${candidate}" == *-checksums.txt ]]; then
    continue
  fi
  ASSETS+=("${candidate}")
done
shopt -u nullglob

if [ "${#ASSETS[@]}" -eq 0 ]; then
  echo "::error::No precompiled binaries found for ${EXT_NAME} in ${ARTIFACTS_DIR}."
  exit 1
fi

CHECKSUM_FILE="${ARTIFACTS_DIR}/${EXT_NAME}-checksums.txt"
if [ -f "${ARTIFACTS_DIR}/cli-checksums.txt" ]; then
  grep -E "  ${EXT_NAME}-" "${ARTIFACTS_DIR}/cli-checksums.txt" > "${CHECKSUM_FILE}" || true
fi
if [ ! -s "${CHECKSUM_FILE}" ]; then
  (cd "${ARTIFACTS_DIR}" && sha256sum "${EXT_NAME}-"* | grep -v -- "-checksums.txt") > "${CHECKSUM_FILE}"
fi
ASSETS+=("${CHECKSUM_FILE}")

# 3. Compose release notes (modular changelog section + install + SHA-256)
NOTES_FILE="$(mktemp)"
if [ -n "${NOTES_SECTION_FILE:-}" ] && [ -s "${NOTES_SECTION_FILE}" ]; then
  cat "${NOTES_SECTION_FILE}" > "${NOTES_FILE}"
  printf '\n---\n\n' >> "${NOTES_FILE}"
else
  printf 'Precompiled GitHub CLI extension binaries for `%s` `%s`.\n\n' "${EXT_NAME}" "${RELEASE_TAG}" > "${NOTES_FILE}"
fi

cat <<EOF >> "${NOTES_FILE}"
- **Canonical Source**: https://github.com/${SOURCE_REPO}/tree/main/extensions/${EXT_NAME}
- **Full Changelog**: https://github.com/${TARGET_REPO}/blob/main/CHANGELOG.md

### Install or Upgrade

\`\`\`bash
gh extension install ${TARGET_REPO}
gh extension upgrade ${SHORT_NAME}
\`\`\`

### SHA-256 Checksums

\`\`\`text
$(cat "${CHECKSUM_FILE}")
\`\`\`
EOF

PRERELEASE_FLAG=()
if [[ "${RELEASE_TAG}" == *-* ]]; then
  PRERELEASE_FLAG+=(--prerelease)
fi

# 4. Idempotent release create or update
if gh release view "${RELEASE_TAG}" --repo "${TARGET_REPO}" >/dev/null 2>&1; then
  gh release upload "${RELEASE_TAG}" "${ASSETS[@]}" --clobber --repo "${TARGET_REPO}"
  gh release edit "${RELEASE_TAG}" --title "${RELEASE_TAG}" --notes-file "${NOTES_FILE}" "${PRERELEASE_FLAG[@]}" --repo "${TARGET_REPO}"
else
  gh release create "${RELEASE_TAG}" "${ASSETS[@]}" \
    --title "${RELEASE_TAG}" \
    --notes-file "${NOTES_FILE}" \
    "${PRERELEASE_FLAG[@]}" \
    --repo "${TARGET_REPO}"
fi

rm -f "${NOTES_FILE}"

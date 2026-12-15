#!/usr/bin/env bash
# Installs (or reinstalls) every neobrutalism.dev component used by the Stitch screens.
# Run from client/: npm run ui:add
set -u

COMPONENTS=(
  accordion alert alert-dialog avatar badge breadcrumb button card chart checkbox collapsible
  dialog dropdown-menu empty field form image-card input input-group label marquee
  navigation-menu native-select pagination popover progress scroll-area select sheet sidebar
  skeleton spinner switch table tabs textarea toast toggle toggle-group tooltip calendar date-picker
)

failed=()
for name in "${COMPONENTS[@]}"; do
  echo "==> $name"
  if ! npx --yes shadcn@latest add "https://neobrutalism.dev/r/${name}.json" --yes --overwrite; then
    failed+=("$name")
  fi
done

echo
if [ ${#failed[@]} -eq 0 ]; then
  echo "All ${#COMPONENTS[@]} components installed."
else
  echo "FAILED (${#failed[@]}): ${failed[*]}"
  echo "Copy these manually from https://www.neobrutalism.dev/docs into src/components/ui/."
  exit 1
fi

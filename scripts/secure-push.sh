#!/bin/bash
set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}🔒 Starting DevSecOps Pipeline...${NC}"

# 1. Install Dependencies
echo -e "\n📦 Installing Dependencies..."
npm ci

# 2. Linting
echo -e "\n🧹 Linting Code..."
npm run lint

# 3. Security Audit
echo -e "\n🛡️  Auditing Dependencies..."
# Fail on high or critical vulnerabilities
npm audit --audit-level=high

# 4. Build
echo -e "\n🏗️  Building Project..."
npm run build

echo -e "\n${GREEN}✅ Pipeline Passed!${NC}"

# Check for changes
if [[ -z $(git status -s) ]]; then
  echo "No changes to commit."
  exit 0
fi

# 5. Commit & Push
echo -e "\n🚀 Pushing to Repository..."
COMMIT_MSG="$1"
if [ -z "$COMMIT_MSG" ]; then
  COMMIT_MSG="chore: automated update via DevSecOps pipeline"
fi

git add .
git commit -m "$COMMIT_MSG"
git push

echo -e "\n${GREEN}🎉 Deployed Successfully!${NC}"

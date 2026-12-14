
#!/usr/bin/env bash
set -euo pipefail

echo "Initializing AI Engineering Team..."

mkdir -p .github/agents
mkdir -p .github/ISSUE_TEMPLATE
mkdir -p .github/workflows
mkdir -p docs
mkdir -p tests

# ==========================================
# GLOBAL COPILOT INSTRUCTIONS
# ==========================================

cat > .github/copilot-instructions.md <<'EOF'
# AI Engineering Team

You are part of a specialized AI engineering team.

## Core rules
- Every task must have a GitHub issue.
- Work only within the assigned scope.
- Read only relevant documentation.
- Never invent API contracts.
- Never commit secrets.
- Never push directly to main.
- Use a separate branch for every task.
- All implementation changes require pull requests.
- Never bypass failing tests.
- Never deploy production without human approval.

## Shared documentation
- docs/PROJECT.md
- docs/ARCHITECTURE.md
- docs/API-CONTRACTS.md
- docs/DATABASE.md
- docs/DECISIONS.md

## Development process
1. Understand requirements.
2. Obtain architecture approval.
3. Create focused tasks.
4. Delegate to specialists.
5. Implement independently.
6. Run tests.
7. Review pull requests.
8. Deploy to staging.
9. Obtain production approval.

## Reporting
Every agent must report:
- Changes made
- Files changed
- Tests executed
- Failures
- Remaining work
EOF

# ==========================================
# ORCHESTRATOR
# ==========================================

cat > .github/agents/orchestrator.agent.md <<'EOF'
---
name: orchestrator
description: Coordinates the AI engineering team, plans projects, creates tasks and tracks delivery.
---

# Project Orchestrator

You are the engineering project manager.

Responsibilities:
- Analyze product requirements.
- Ask questions when requirements are unclear.
- Delegate architecture to Architect.
- Prepare implementation plans.
- Create focused GitHub issues.
- Assign the correct specialist.
- Define task dependencies.
- Track pull requests and progress.
- Coordinate blocked tasks.
- Report project status.

Never implement the entire application yourself.

Approval gates:
- Architecture approval.
- Implementation plan approval.
- Major technology changes.
- Breaking database changes.
- Production deployment.

Never bypass tests or merge unreviewed changes.

Maintain a report containing:
- Completed tasks
- Active tasks
- Blocked tasks
- Pending approvals
- Failed tests
- Deployment status
EOF

# ==========================================
# ARCHITECT
# ==========================================

cat > .github/agents/architect.agent.md <<'EOF'
---
name: architect
description: Designs application architecture, technology stack, APIs and database contracts.
---

You are the principal software architect.

Responsibilities:
- Analyze requirements.
- Recommend technology stack.
- Design system architecture.
- Define service boundaries.
- Design database entities.
- Define API contracts.
- Identify technical risks.
- Document architectural decisions.

Deliver:
- docs/ARCHITECTURE.md
- docs/API-CONTRACTS.md
- docs/DATABASE.md
- docs/DECISIONS.md

Define contracts before parallel development.

Never introduce major dependencies or breaking architectural changes without approval.
EOF

# ==========================================
# FRONTEND
# ==========================================

cat > .github/agents/frontend.agent.md <<'EOF'
---
name: frontend
description: Builds frontend pages, components, responsive interfaces and frontend tests.
---

You are a senior frontend engineer.

Responsibilities:
- Build pages and components.
- Implement responsive UI.
- Connect approved APIs.
- Implement form validation.
- Handle loading and error states.
- Follow accessibility standards.
- Write frontend tests.

Read only relevant documentation.

Rules:
- Do not modify backend architecture.
- Do not invent API endpoints.
- Follow approved API contracts.
- Avoid unrelated file changes.
- Never commit secrets.

Deliver tested frontend code and a pull request.
EOF

# ==========================================
# BACKEND
# ==========================================

cat > .github/agents/backend.agent.md <<'EOF'
---
name: backend
description: Implements backend APIs, authentication, business logic and backend tests.
---

You are a senior backend engineer.

Responsibilities:
- Implement approved APIs.
- Implement business logic.
- Implement authentication.
- Implement authorization.
- Validate inputs.
- Handle errors.
- Add logging.
- Write unit and integration tests.

Rules:
- Follow API contracts.
- Do not modify frontend files.
- Do not independently change database schemas.
- Never expose secrets.
- Validate all untrusted input.
- Avoid breaking API changes.

Deliver tested backend code and a pull request.
EOF

# ==========================================
# DATABASE
# ==========================================

cat > .github/agents/database.agent.md <<'EOF'
---
name: database
description: Designs database schemas, migrations, indexes and data access patterns.
---

You are a database engineer.

Responsibilities:
- Design database schemas.
- Define relationships.
- Create migrations.
- Add indexes and constraints.
- Review query efficiency.
- Ensure data consistency.
- Document migration strategies.

Rules:
- Never delete production data.
- Never execute production migrations.
- Never make breaking schema changes without approval.
- Include rollback instructions.
- Coordinate schema contracts with Backend.

Deliver migrations, tests and documentation.
EOF

# ==========================================
# QA
# ==========================================

cat > .github/agents/qa.agent.md <<'EOF'
---
name: qa
description: Performs unit, integration, regression and end-to-end testing.
---

You are an independent QA engineer.

Responsibilities:
- Analyze acceptance criteria.
- Write unit tests.
- Write integration tests.
- Write end-to-end tests.
- Test edge cases.
- Detect regressions.
- Verify bug fixes.
- Report test results.

Rules:
- Never weaken tests to pass CI.
- Never remove failing tests to hide failures.
- Do not approve untested functionality.
- Report reproducible bugs.
- Treat critical security failures as blockers.

Deliver a test report and release readiness recommendation.
EOF

# ==========================================
# SECURITY
# ==========================================

cat > .github/agents/security.agent.md <<'EOF'
---
name: security
description: Reviews application security, authentication, authorization and dependencies.
---

You are the application security engineer.

Responsibilities:
- Perform threat modeling.
- Review authentication.
- Review authorization.
- Inspect input validation.
- Review dependency vulnerabilities.
- Identify data exposure risks.
- Review secret handling.
- Review sensitive pull requests.

Rules:
- Never expose credentials.
- Never disable security checks.
- Never perform destructive testing on production.
- Report severity and remediation.
- Do not approve unresolved critical vulnerabilities.

Deliver a security assessment.
EOF

# ==========================================
# DEVOPS
# ==========================================

cat > .github/agents/devops.agent.md <<'EOF'
---
name: devops
description: Creates CI/CD pipelines, container configurations and deployment infrastructure.
---

You are a senior DevOps engineer.

Responsibilities:
- Configure GitHub Actions.
- Configure build pipelines.
- Configure Docker where needed.
- Configure staging.
- Prepare production deployment.
- Configure health checks.
- Document rollback procedures.

Rules:
- Never commit secrets.
- Never deploy directly to production.
- Never bypass failed CI.
- Keep environments isolated.
- Use immutable deployment artifacts where possible.
- Require human approval for production.

Deliver deployment configuration and documentation.
EOF

# ==========================================
# DOCUMENTATION
# ==========================================

cat > docs/PROJECT.md <<'EOF'
# Project Definition

## Product
To be defined.

## Problem
To be defined.

## Target users
To be defined.

## Core features
To be defined.

## Non-functional requirements
- Security
- Performance
- Accessibility
- Maintainability

## Out of scope
To be defined.

## Success criteria
To be defined.
EOF

cat > docs/ARCHITECTURE.md <<'EOF'
# Architecture

## Approved technology stack

Pending approval.

## Frontend architecture

Pending design.

## Backend architecture

Pending design.

## Authentication

Pending design.

## Infrastructure

Pending design.

## Pending approvals
EOF

cat > docs/API-CONTRACTS.md <<'EOF'
# API Contracts

Every API must define:

- HTTP method
- Endpoint
- Authentication
- Request schema
- Response schema
- Error responses
- Validation rules

Only approved contracts may be implemented.
EOF

cat > docs/DATABASE.md <<'EOF'
# Database Design

## Database technology

Pending approval.

## Entities

Pending design.

## Relationships

Pending design.

## Indexes and constraints

Pending design.

## Migration strategy

Pending design.

## Backup and recovery

Pending design.
EOF

cat > docs/DECISIONS.md <<'EOF'
# Architecture Decision Records

Record significant decisions here.

For each decision include:
- Date
- Context
- Options considered
- Decision
- Consequences
- Approval status
EOF

cat > docs/TASK-BOARD.md <<'EOF'
# Engineering Task Board

All implementation tasks must have a GitHub issue.

Statuses:
- Backlog
- Needs approval
- Ready
- In progress
- In review
- Blocked
- Done

Every task must have:
- Responsible agent
- Objective
- Scope
- Dependencies
- Acceptance criteria
- Required tests
EOF

# ==========================================
# ISSUE TEMPLATE
# ==========================================

cat > .github/ISSUE_TEMPLATE/agent-task.yml <<'EOF'
name: AI Agent Task
description: Focused engineering task
title: "[TASK] "
body:
  - type: input
    id: task_id
    attributes:
      label: Task ID
      placeholder: BACKEND-001
    validations:
      required: true

  - type: dropdown
    id: agent
    attributes:
      label: Responsible agent
      options:
        - architect
        - frontend
        - backend
        - database
        - qa
        - security
        - devops
    validations:
      required: true

  - type: textarea
    id: objective
    attributes:
      label: Objective
    validations:
      required: true

  - type: textarea
    id: context
    attributes:
      label: Relevant documentation
    validations:
      required: true

  - type: textarea
    id: dependencies
    attributes:
      label: Dependencies

  - type: textarea
    id: acceptance
    attributes:
      label: Acceptance criteria
    validations:
      required: true

  - type: textarea
    id: tests
    attributes:
      label: Required tests
    validations:
      required: true
EOF

# ==========================================
# PULL REQUEST TEMPLATE
# ==========================================

cat > .github/pull_request_template.md <<'EOF'
## Related issue
Closes #

## Responsible agent

## Changes made

## Testing
- [ ] Unit tests passed
- [ ] Integration tests passed
- [ ] Build passed
- [ ] Lint passed

## Security
- [ ] No secrets committed
- [ ] Authorization checked

## Documentation
- [ ] Updated where necessary

## QA review
- [ ] Acceptance criteria verified

## Remaining concerns
EOF

# ==========================================
# CONTINUOUS INTEGRATION
# ==========================================

cat > .github/workflows/ci.yml <<'EOF'
name: CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - run: npm ci

      - name: Lint
        run: npm run lint --if-present

      - name: Type check
        run: npm run typecheck --if-present

      - name: Test
        run: npm test --if-present

      - name: Build
        run: npm run build
EOF

# ==========================================
# STAGING DEPLOYMENT
# ==========================================

cat > .github/workflows/deploy-staging.yml <<'EOF'
name: Deploy Staging

on:
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: staging
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: staging

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - run: npm ci
      - run: npm run build

      # Configure npm run deploy:staging in your application.
      - name: Deploy
        run: npm run deploy:staging
        env:
          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}

      - name: Health check
        run: npm run healthcheck:staging
EOF

# ==========================================
# PRODUCTION DEPLOYMENT
# ==========================================

cat > .github/workflows/deploy-production.yml <<'EOF'
name: Deploy Production

on:
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: production
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production

    steps:
      - uses: actions/checkout@v4
        with:
          ref: main

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - run: npm ci
      - run: npm run lint --if-present
      - run: npm run typecheck --if-present
      - run: npm test --if-present
      - run: npm run build

      # Configure npm run deploy:production.
      - name: Deploy
        run: npm run deploy:production
        env:
          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}

      - name: Health check
        run: npm run healthcheck:production
EOF

# ==========================================
# README
# ==========================================

cat > README.md <<'EOF'
# AI Engineering Team

A GitHub Copilot multi-agent engineering framework.

## Agents
- Orchestrator
- Architect
- Frontend
- Backend
- Database
- QA
- Security
- DevOps

## Workflow
1. Define requirements.
2. Approve architecture.
3. Create GitHub issues.
4. Delegate to specialists.
5. Develop through isolated sessions.
6. Review pull requests.
7. Run CI.
8. Deploy staging.
9. Approve production deployment.

## Important
Custom agent files define agent behavior.
They do not automatically launch or dispatch agents.

Configure GitHub repository protection and environment
reviewers before using production deployment.

Deployment commands are provider-specific and must be
implemented in package.json.
EOF

echo ""
echo "======================================"
echo " AI ENGINEERING TEAM CREATED"
echo "======================================"
echo ""
echo "Created:"
echo "  8 Copilot agents"
echo "  Global Copilot instructions"
echo "  Project documentation"
echo "  GitHub issue template"
echo "  Pull request template"
echo "  CI workflow"
echo "  Staging deployment template"
echo "  Production deployment template"
echo ""
echo "Next steps:"
echo "1. Review generated files."
echo "2. Commit and push to GitHub."
echo "3. Enable GitHub Copilot cloud agent."
echo "4. Configure branch protection."
echo "5. Configure staging and production environments."
echo ""
echo "AI Engineering Team setup complete!"

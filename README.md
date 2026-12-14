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

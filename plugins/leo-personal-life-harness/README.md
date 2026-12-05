# leo-personal-life

Personal-life tooling that does not belong in the coding plugin.

| Skill | What it does |
|---|---|
| `leo-todoist` | Todoist tasks, projects, labels and comments through the official `td` CLI |
| `leo-notion` | Notion pages, data sources and files through the official `ntn` CLI |
| `leo-tech-resume-optimizer` | Technical resumes for SWE, PM, data and DevOps roles |
| `leo-resume-ats-optimizer` | ATS compatibility, keyword match and formatting fixes |
| `leo-cover-letter-generator` | Cover letters built from a resume and a job description |

## Tools the skills suggest

The two CLI skills expect the tools to be installed and authenticated once; they never store credentials themselves.

```sh
# Todoist
npm install --global @todoist/cli
td auth login

# Notion
curl -fsSL https://ntn.dev | bash   # or: npm install --global ntn
ntn login
```

Headless runs use `td auth token <token>` and `NOTION_API_TOKEN`; keep both in a secret store, never in the repo.

## Third-party skills

The three resume skills are vendored from [paramchoudhary/resumeskills](https://github.com/paramchoudhary/resumeskills) under MIT. See `THIRD-PARTY.md`; each skill keeps its upstream `LICENSE`.

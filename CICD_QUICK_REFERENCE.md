# 🎯 CI/CD Pipeline Quick Reference

## 📂 File Structure

```
EthioXplore/
├── .github/
│   ├── workflows/
│   │   ├── test.yml                    (Unit tests)
│   │   ├── lint-typecheck.yml          (Code quality)
│   │   ├── build.yml                   (Mobile builds)
│   │   └── deploy.yml                  (AWS deployment)
│   └── CI_CD_DOCUMENTATION.md          (Full docs)
│
├── backend/
│   ├── package.json                    (Add npm scripts)
│   └── [source code]
│
├── frontend/
│   ├── package.json                    (Add npm scripts)
│   └── [source code]
│
├── README_CICD.md                      (Quick start)
├── CICD_SETUP_CHECKLIST.md             (Setup steps)
├── CICD_SETUP_SUMMARY.md               (Overview)
├── AWS_SETUP_GUIDE.md                  (AWS config)
└── .gitignore
```

---

## 🔄 CI/CD Pipeline Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ Developer Action                                                 │
│ ├─ Create/update code                                           │
│ └─ Push to GitHub branch (develop or main)                      │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│ GitHub Actions Triggered                                        │
│ ├─ On PR to develop/main                                        │
│ └─ On push to develop/main                                      │
└────────────────────────┬────────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┬──────────────────┐
         │               │               │                  │
         ▼               ▼               ▼                  ▼
    ┌────────────┐ ┌─────────────┐ ┌──────────┐ ┌──────────────┐
    │   test.    │ │   lint &    │ │  build   │ │   deploy     │
    │    yml     │ │ typecheck.  │ │   yml    │ │    yml       │
    │            │ │     yml     │ │          │ │              │
    │ (10 min)   │ │   (5 min)   │ │(20-30m)  │ │   (15 min)   │
    └────────────┘ └─────────────┘ └──────────┘ └──────────────┘
         │               │               │                  │
         │ ✅/❌         │ ✅/❌         │ ✅/❌            │ ✅/❌
         │               │               │                  │
         └───────────────┼───────────────┴──────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │  Results Summary                   │
        ├────────────────────────────────────┤
        │  ✅ All passing → Ready to merge   │
        │  ❌ Any failed → Fix & resubmit    │
        └────────────────────────────────────┘
```

---

## ⏱️ Quick Timeline

```
Timeline          Task              Duration   Status
──────────────────────────────────────────────────────
Day 1, Hour 1     Backend setup     30 min     ⏳ Pending
Day 1, Hour 2     Frontend setup    30 min     ⏳ Pending
Day 1, Hour 3     Test locally      15 min     ⏳ Pending
                  + GitHub secrets  15 min     ⏳ Pending (optional)
                                    ────────
                  Total setup       ~1.5-3h    ⏳ Pending

Day 1, Hour 4     First commit      5 min      ⏳ Pending
                  Watch workflows   15 min     ⏳ Pending
                  Fix any issues    varies     ⏳ Pending

AWS Setup         (Optional)        ~2 hours   ⏳ Pending
(Following week)
```

---

## 📊 Workflow Decision Tree

```
Developer pushes code to GitHub
              │
              ├─ Always triggered:
              │  ├─ test.yml ────────────────────┐
              │  └─ lint-typecheck.yml ──────────┤
              │                                   │
              ├─ If frontend changed:            │
              │  └─ build.yml ────────────────────┼─ Run in parallel
              │                                   │
              └─ If backend changed:             │
                 └─ deploy.yml ────────────────────┤
                                                  │
                                                  ▼
                                    ┌─────────────────┐
                                    │ All complete    │
                                    ├─────────────────┤
                                    │ Show results    │
                                    │ ✅ or ❌        │
                                    └─────────────────┘
```

---

## 🎮 How to Interact

### View Workflow Status

```
GitHub.com
  → Your Repository
    → Actions (tab)
      → Select workflow
        → View details & logs
```

### Trigger Manually

```
GitHub.com
  → Your Repository
    → Actions (tab)
      → Select workflow
        → "Run workflow" button
          → Choose branch
            → Confirm
```

### Debug Issues

```
Failed workflow?
  → Click on failed job
    → View detailed logs
      → Search for error message
        → Fix locally
          → Push again
```

---

## ✅ Checklist: What to Do Today

- [ ] Read this file (5 min)
- [ ] Read README_CICD.md (10 min)
- [ ] Backend setup: Add npm scripts (10 min)
- [ ] Frontend setup: Add npm scripts (10 min)
- [ ] Test locally: npm test (10 min)
- [ ] Commit and push (2 min)
- [ ] Watch workflows on GitHub (15 min)
- [ ] If errors: Fix and retry (varies)

**Total: 30-60 minutes**

---

## 🔑 Key Files to Understand

| File | Size | Purpose |
|------|------|---------|
| test.yml | 130 lines | Run backend + frontend tests |
| lint-typecheck.yml | 110 lines | Code quality checks |
| build.yml | 120 lines | iOS/Android builds |
| deploy.yml | 170 lines | AWS deployment |
| CI_CD_DOCUMENTATION.md | 400+ lines | Complete reference |
| AWS_SETUP_GUIDE.md | 500+ lines | AWS configuration |

**Start with**: README_CICD.md + CICD_SETUP_CHECKLIST.md

---

## 💡 Pro Tips

1. **Always test locally first:**
   ```bash
   npm test
   npm run lint
   npm run typecheck
   ```

2. **Fix linting automatically:**
   ```bash
   npm run lint -- --fix
   ```

3. **Check workflow logs for details:**
   - GitHub → Actions → Failed workflow → Click job → See logs

4. **Commit frequently:**
   - Smaller commits = easier debugging if CI fails

5. **Read GitHub Actions output:**
   - It tells you exactly what failed and why

---

## 🚨 Common Status Indicators

```
✅ Green checkmark
   → Workflow passed
   → Ready to review/merge
   → No issues found

❌ Red X mark
   → Workflow failed
   → Fix the issue
   → Push again

🟡 Yellow circle
   → Workflow running
   → Be patient
   → Check back in 5-30 minutes

⏭️ Skip symbol
   → Workflow was skipped
   → Likely due to branch rules
   → Check branch protection settings
```

---

## 🎯 Branches & Workflows

```
Branch      Triggers Which Workflows
──────────────────────────────────────
main        ✅ test.yml
            ✅ lint-typecheck.yml
            ✅ build.yml (if frontend changed)
            ✅ deploy.yml (if backend changed)

develop     ✅ test.yml
            ✅ lint-typecheck.yml
            ✅ build.yml (if frontend changed)
            ✅ deploy.yml (if backend changed)

feature/*   ❌ No workflows
            (Only on PR to develop/main)

hotfix/*    ✅ All workflows (on PR/merge)
```

---

## 📈 Success Indicators

### Week 1
- ✅ All workflows run without errors
- ✅ Tests pass consistently
- ✅ Linting checks pass
- ✅ Team understands the pipeline

### Week 2
- ✅ Developers use pre-commit checks
- ✅ No failures on main branch
- ✅ APK builds successful
- ✅ AWS deployment working

### Week 3+
- ✅ Zero critical bugs
- ✅ Code coverage maintained
- ✅ Deployments automated
- ✅ Team confident with CI/CD

---

## 🔗 Quick Links

**Documentation:**
- Main README: `README_CICD.md`
- Setup Guide: `CICD_SETUP_CHECKLIST.md`
- Full Docs: `.github/CI_CD_DOCUMENTATION.md`
- AWS Setup: `AWS_SETUP_GUIDE.md`

**Workflow Files:**
- Tests: `.github/workflows/test.yml`
- Linting: `.github/workflows/lint-typecheck.yml`
- Building: `.github/workflows/build.yml`
- Deployment: `.github/workflows/deploy.yml`

---

## ❓ Need Help?

1. **Quick question?**
   - Check README_CICD.md
   - Search .github/CI_CD_DOCUMENTATION.md

2. **Setup problem?**
   - Follow CICD_SETUP_CHECKLIST.md
   - Check "Troubleshooting" section

3. **Workflow failed?**
   - View logs in GitHub Actions
   - Look for error message
   - Try local reproduction

4. **AWS issue?**
   - See AWS_SETUP_GUIDE.md
   - Check CloudWatch logs

5. **Still stuck?**
   - Ask team lead
   - Post in team Slack
   - Create GitHub issue

---

## 📝 Notes

- Workflows run **automatically** - no manual trigger needed
- Results appear in GitHub UI within seconds
- All workflows run **in parallel** (not one after another)
- Each workflow is **independent** (one failing doesn't stop others)
- Logs are kept for **90 days** in GitHub

---

**Quick Start**: 
1. Read this file
2. Follow CICD_SETUP_CHECKLIST.md
3. Push a commit
4. Watch workflows on GitHub Actions tab

**Done!** 🎉

---

*Last Updated: May 25, 2026*

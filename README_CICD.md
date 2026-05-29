git add .# 🚀 EthioXplore CI/CD Pipeline

GitHub Actions CI/CD pipeline for the EthioXplore project - enabling automated testing, building, and deployment.

## 📋 Quick Links

- **[Setup Checklist](CICD_SETUP_CHECKLIST.md)** - Get started in 1-3 hours
- **[Backend Setup](backend/README.md)** - Node.js + Express
- **[Frontend Setup](frontend/README.md)** - React Native mobile app

---

## ✨ What You Get

### 4 Production-Ready Workflows

```
┌─────────────────────────────────────────────────────┐
│         GitHub Actions CI/CD Pipeline               │
├─────────────────────────────────────────────────────┤
│                                                     │
│  1. test.yml                  (10 min)              │
│     ├─ Backend unit tests                           │
│     ├─ Frontend unit tests                          │
│     └─ Coverage reports to Codecov                  │
│                                                     │
│  2. lint-typecheck.yml        (5 min)               │
│     ├─ Backend: ESLint, TypeScript, Prettier       │
│     ├─ Frontend: ESLint, TypeScript, Prettier      │
│     └─ Security: npm audit, dependency review      │
│                                                     │
│  3. build.yml                 (20-30 min)           │
│     ├─ Build Android APK                           │
│     └─ Build iOS app                               │
│                                                     │
│  4. deploy.yml                (15 min)              │
│     ├─ Build Docker image                          │
│     ├─ Push to AWS ECR                             │
│     └─ Deploy to AWS ECS staging                   │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 🎯 Workflows Explained

### 1. **Automated Testing** (`test.yml`)

**When it runs:**
- On every pull request to develop/main
- On every push to develop/main

**What it tests:**
- Backend with PostgreSQL & MongoDB services
- Frontend with Jest
- Code coverage tracking

**Example output:**
```
✅ Backend tests passed (42/42)
✅ Frontend tests passed (28/28)
📊 Coverage: 85% backend, 72% frontend
```

### 2. **Code Quality** (`lint-typecheck.yml`)

**When it runs:**
- On every PR and push
- Checks code before merge

**What it checks:**
- ESLint code style
- TypeScript type safety
- Prettier formatting
- npm audit security
- Dependency vulnerabilities

**Example output:**
```
✅ ESLint: No errors
✅ TypeScript: Type checking passed
✅ Prettier: Code is formatted correctly
✅ npm audit: No vulnerabilities
```

### 3. **Mobile Builds** (`build.yml`)

**When it runs:**
- On push to develop/main (when frontend changes)
- Can be triggered manually

**What it builds:**
- Android APK
- iOS app
- Downloads available as artifacts

**Example output:**
```
✅ Android APK: 127MB (available for 30 days)
✅ iOS app: Built successfully
📦 Artifacts ready for download
```

### 4. **AWS Deployment** (`deploy.yml`)

**When it runs:**
- On push to develop (when backend changes)
- Can be triggered manually

**What it deploys:**
- Containerizes backend in Docker
- Pushes to AWS ECR
- Updates ECS service
- Runs health checks

**Example output:**
```
✅ Docker image built
✅ Pushed to ECR: ethioxplore-backend:abc1234
✅ Deployed to ECS
✅ Health checks passed
```

---

## 🚀 Getting Started (5 Minutes)

### Step 1: Add Backend Scripts

```bash
cd backend
npm install --save-dev typescript eslint prettier jest ts-jest
```

Edit `backend/package.json`:
```json
{
  "scripts": {
    "test": "jest --coverage",
    "lint": "eslint src --ext .ts",
    "typecheck": "tsc --noEmit",
    "build": "tsc"
  }
}
```

### Step 2: Add Frontend Scripts

```bash
cd frontend
npm install --save-dev typescript eslint prettier jest ts-jest
```

Edit `frontend/package.json`:
```json
{
  "scripts": {
    "test": "jest --coverage",
    "lint": "eslint src --ext .ts,.tsx",
    "typecheck": "tsc --noEmit"
  }
}
```

### Step 3: Test Locally

```bash
# Backend
npm run lint
npm run typecheck
npm test

# Frontend
npm run lint
npm run typecheck
npm test
```

### Step 4: Commit & Push

```bash
git add .
git commit -m "Add CI/CD scripts"
git push origin develop
```

**That's it!** Workflows will start automatically.

---

## 📊 Status Dashboard

Check the status of your workflows:

1. Go to your GitHub repository
2. Click **Actions** tab
3. See real-time status:
   - 🟢 Green = Passing
   - 🔴 Red = Failed
   - 🟡 Yellow = Running

---

## 🛠️ Common Commands

### Check Workflows in GitHub

```
Repository → Actions tab → Select workflow → View details
```

### Run Tests Locally

```bash
npm test                    # Run tests
npm test -- --coverage      # With coverage report
npm test -- --watch         # Watch mode
```

### Fix Linting Issues

```bash
npm run lint -- --fix       # Auto-fix ESLint issues
npx prettier --write .      # Auto-format code
```

### Manual Workflow Trigger

1. Go to **Actions** tab
2. Select workflow name
3. Click **Run workflow**
4. Choose branch
5. Click **Run**

---

## ⚙️ Configuration (Optional)

### GitHub Secrets (For AWS Deployment)

1. Go to **Settings → Secrets and variables → Actions**
2. Click **New repository secret**
3. Add:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`

Without these, AWS steps will be skipped (won't block builds).

### Deployment (Optional for MVP)

For MVP phase, focus on local development and testing. Deployment options:
- **Railway/Render**: $5-20/month, recommended
- **AWS**: $60+/month, for production
- **Heroku**: Free tier deprecated

Choose when ready to deploy - not needed for MVP.

---

## 📚 Documentation

| Document | Purpose |
|----------|---------||
| [CICD_SETUP_CHECKLIST.md](CICD_SETUP_CHECKLIST.md) | Step-by-step setup guide |
| [backend/README.md](backend/README.md) | Backend development guide |
| [frontend/README.md](frontend/README.md) | Frontend development guide |
| [.github/workflows/](.github/workflows/) | Workflow definitions |

---

## 🆘 Troubleshooting

### Tests Failing?
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm test
```

### Linting Errors?
```bash
npm run lint -- --fix
```

### TypeScript Errors?
```bash
npm run typecheck
```

### Still Stuck?
- Check GitHub Actions logs (click workflow details)
- Check [CICD_SETUP_CHECKLIST.md](CICD_SETUP_CHECKLIST.md) for setup help
- Ask in team Slack or contact DevOps team

---

## 📈 Workflow Execution Times

| Workflow | Duration | When |
|----------|----------|------|
| test.yml | ~10 min | Every PR/push |
| lint-typecheck.yml | ~5 min | Every PR/push |
| build.yml | ~20-30 min | On frontend changes |
| deploy.yml | ~15 min | On backend changes |

**All run in parallel** (start simultaneously, not sequentially)

---

## 👥 Team Guidelines

### For Developers

1. **Before pushing code:**
   ```bash
   npm run lint -- --fix
   npm run typecheck
   npm test
   ```

2. **After pushing:**
   - Wait for GitHub Actions to complete
   - Check if tests pass (green ✅ or red ❌)
   - Fix any failures and push again

3. **Merge requirements:**
   - ✅ All tests passing
   - ✅ Code review approved
   - ✅ No merge conflicts

### For Team Leads

- Monitor **Actions** tab for failed builds
- Review logs on failures
- Notify team of issues
- Keep CI/CD running smoothly

### For DevOps

- Monitor AWS deployments
- Check CloudWatch logs
- Manage AWS credentials
- Handle infrastructure issues

---

## 🎯 Success Metrics

Track these metrics to ensure CI/CD is working well:

| Metric | Target | How to Check |
|--------|--------|--------------|
| Test pass rate | >95% | GitHub Actions logs |
| Build time | <30 min | Workflow execution time |
| Deployment success | >99% | AWS CloudWatch |
| Code coverage | >70% | Codecov reports |
| Critical bugs | <3 per release | Bug tracking system |

---

## 🔄 Workflow Visualization

```
Developer pushes code
        ↓
GitHub Actions triggered
        ├─ test.yml runs in parallel
        ├─ lint-typecheck.yml runs in parallel
        ├─ build.yml runs in parallel (on frontend changes)
        └─ deploy.yml runs in parallel (on backend changes)
        ↓
All workflows complete
        ↓
Results shown on GitHub
        ├─ ✅ Green = Ready to merge
        └─ ❌ Red = Fix required
```

---

## 📋 Prerequisites

### Required
- GitHub repository
- Node.js 18.x+
- npm or yarn

### Optional (for full deployment)
- AWS account
- Docker (for local testing)
- AWS CLI configured locally

---

## 🚀 What's Next?

1. **Today**: Follow [CICD_SETUP_CHECKLIST.md](CICD_SETUP_CHECKLIST.md)
2. **This Week**: Team training on CI/CD
3. **Next Week**: Enable AWS deployment (optional)
4. **Ongoing**: Monitor and optimize workflows

---

## 📞 Support

- **Setup help?** Check [CICD_SETUP_CHECKLIST.md](CICD_SETUP_CHECKLIST.md)
- **Backend issues?** See [backend/README.md](backend/README.md)
- **Frontend issues?** See [frontend/README.md](frontend/README.md)
- **Need help?** Check GitHub Actions logs or contact DevOps team

---

## ✅ Deliverables (Task D1)

✔️ 4+ GitHub Actions workflows  
✔️ Unit test automation (test.yml)  
✔️ Linting & type checking (lint-typecheck.yml)  
✔️ iOS/Android builds (build.yml)  
✔️ AWS deployment (deploy.yml)  
✔️ Complete documentation  
✔️ Team training materials  
✔️ Setup checklist  

---

**Status**: Ready to use  
**Last Updated**: May 25, 2026  
**Maintained by**: DevOps Team  
**Next Steps?** See [CICD_SETUP_CHECKLIST.md](CICD_SETUP_CHECKLIST.md)

# CI/CD Pipeline Setup Checklist

## ✅ GitHub Actions Workflows Created

The following workflows have been created and are ready to use:

### 1. **test.yml** ✅
- **Trigger**: PR and push to develop/main
- **Jobs**: 
  - Backend unit tests (PostgreSQL + MongoDB services)
  - Frontend unit tests
  - Coverage reports to Codecov
- **Duration**: ~10 minutes

### 2. **lint-typecheck.yml** ✅
- **Trigger**: PR and push to develop/main
- **Jobs**:
  - Backend linting, type checks, formatting
  - Frontend linting, type checks, formatting
  - Security scanning (npm audit)
  - Dependency review
- **Duration**: ~5 minutes

### 3. **build.yml** ✅
- **Trigger**: Push to develop/main (on frontend changes)
- **Jobs**:
  - Build Android APK (Ubuntu)
  - Build iOS App (macOS)
  - Upload artifacts
- **Duration**: ~20-30 minutes

### 4. **deploy.yml** ✅
- **Trigger**: Push to develop (on backend changes)
- **Jobs**:
  - Build Docker image
  - Push to AWS ECR
  - Deploy to ECS
  - Post-deployment health checks
- **Duration**: ~15 minutes

---

## 🔧 Pre-Launch Configuration Required

### Step 1: Backend Setup (Next 30 minutes)

- [ ] Install Node.js dependencies: `cd backend && npm install`
- [ ] Add these scripts to `backend/package.json`:
  ```json
  {
    "test": "jest --coverage",
    "lint": "eslint src --ext .ts,.js",
    "typecheck": "tsc --noEmit",
    "format:check": "prettier --check .",
    "build": "tsc"
  }
  ```
- [ ] Install dev dependencies:
  ```bash
  npm install --save-dev \
    @types/node @types/express typescript \
    eslint @typescript-eslint/eslint-plugin prettier \
    jest ts-jest @types/jest
  ```
- [ ] Create `.eslintrc.json` and `prettier.config.js` in backend root
- [ ] Verify tests pass locally: `npm test`

### Step 2: Frontend Setup (Next 30 minutes)

- [ ] Install React Native dependencies: `cd frontend && npm install`
- [ ] Add these scripts to `frontend/package.json`:
  ```json
  {
    "test": "jest --coverage",
    "lint": "eslint src --ext .ts,.tsx,.js,.jsx",
    "typecheck": "tsc --noEmit",
    "format:check": "prettier --check .",
    "build:android": "react-native build-android",
    "build:ios": "react-native build-ios"
  }
  ```
- [ ] Install dev dependencies:
  ```bash
  npm install --save-dev \
    typescript @types/react-native \
    eslint @typescript-eslint/eslint-plugin prettier \
    jest ts-jest @types/jest
  ```
- [ ] Create `.eslintrc.json` and `prettier.config.js` in frontend root
- [ ] Verify tests pass locally: `npm test`

### Step 3: GitHub Secrets (Next 15 minutes)

Only required if you want to enable AWS deployment:

1. Go to GitHub: **Settings → Secrets and variables → Actions**
2. Click **New repository secret**
3. Add secrets:
   - `AWS_ACCESS_KEY_ID` - Get from AWS IAM user
   - `AWS_SECRET_ACCESS_KEY` - Get from AWS IAM user

**Note**: Without these secrets, deploy.yml will fail at AWS steps (but won't block other workflows)

### Step 4: Deployment Setup (Optional, for later)

For MVP, focus on local development and testing. Deployment options:
- **Railway/Render** (recommended for MVP): Simple, $5-20/month
- **AWS** (for production): More complex, $60+/month
- **Heroku** (legacy option): Free tier deprecated

Deploy when ready - not needed for MVP phase.

---

## 🚀 Testing the Pipeline

### Local Testing (Before Pushing):

```bash
# Backend
cd backend
npm install
npm run lint
npm run typecheck
npm test

# Frontend
cd frontend
npm install
npm run lint
npm run typecheck
npm test
```

### GitHub Actions Testing:

1. Push changes to `develop` branch
2. Go to **Actions** tab on GitHub
3. Watch workflows execute
4. Check logs for any failures
5. Fix issues locally and push again

---

## 📊 Expected Workflow Status

After setup completes, expected results:

| Workflow | Status | Time |
|----------|--------|------|
| test.yml | ✅ Passing | 10 min |
| lint-typecheck.yml | ✅ Passing | 5 min |
| build.yml | ⚠️ Manual setup needed | 20-30 min |
| deploy.yml | ⚠️ AWS secrets needed | 15 min |

**⚠️ Note**: build.yml and deploy.yml require additional setup but won't block merges

---

## 👥 Team Training

### For Frontend Developers:

1. All code must pass linting and type checks before merging
2. Unit tests must pass
3. New components should have >80% test coverage
4. Use `npm run lint -- --fix` to auto-fix formatting

### For Backend Developers:

1. All endpoints must have unit tests
2. TypeScript types required for all functions
3. Database migrations tested before deployment
4. Use `npm run typecheck` to catch type errors early

### For DevOps/Release Manager:

1. Monitor **Actions** tab for failed deployments
2. Review CloudWatch logs in AWS console
3. Use manual workflow triggers for special deployments
4. Keep AWS credentials rotated and secure

---

## 📋 Daily Workflow

### Developer's Typical Day:

1. **Morning**: Pull latest code
   ```bash
   git pull origin develop
   npm install  # If dependencies changed
   ```

2. **During Development**: Keep CI/CD in mind
   ```bash
   npm run lint -- --fix      # Before committing
   npm run typecheck          # Check types
   npm test                   # Run tests
   git push                   # GitHub Actions runs automatically
   ```

3. **Pull Request**: Wait for CI checks
   - Red ❌ = Fix issues, push again
   - Green ✅ = Ready for review

4. **After Merge**: Monitor deployment (if merge to develop)
   - Check **Actions** tab
   - Verify staging deployment successful
   - Check logs if issues occur

---

## 🆘 Common Issues & Quick Fixes

### ❌ Tests failing locally but not on CI

```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm test
```

### ❌ ESLint errors

```bash
# Auto-fix formatting and linting
npm run lint -- --fix
```

### ❌ TypeScript errors

```bash
# Check types
npm run typecheck

# Fix tsconfig.json if needed
```

### ❌ Build failures

- Check Node.js version matches (18.x)
- Check all dependencies installed: `npm ci`
- Review error logs in GitHub Actions

### ❌ Deployment stuck

- Check AWS credentials are valid
- Verify ECS cluster/service names match
- Check CloudWatch logs in AWS console

---

## 📚 Documentation

- **CI/CD Guide**: See [README_CICD.md](README_CICD.md)
- **Workflow Files**: See [.github/workflows/](.github/workflows/)
- **Backend Setup**: See [backend/README.md](backend/README.md)
- **Frontend Setup**: See [frontend/README.md](frontend/README.md)

---

## 🎯 Next Steps

1. **Today**: Complete Backend and Frontend setup steps (1-2 hours)
2. **Today**: Push dummy commit to test workflows
3. **Tomorrow**: Review workflow logs and fix any issues
4. **This Week**: Team training session on CI/CD best practices
5. **Next Week**: Set up AWS deployment (optional but recommended)

---

## 📞 Support

- **Questions?** Contact DevOps team
- **Issues?** Check logs in GitHub Actions
- **Stuck?** Ask in team Slack channel

---

**Setup Status**: Ready for immediate use  
**Last Updated**: May 25, 2026  
**Next Review**: June 1, 2026

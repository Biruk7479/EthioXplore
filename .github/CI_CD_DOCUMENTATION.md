# GitHub Actions CI/CD Pipeline Documentation

## Overview

EthioXplore uses GitHub Actions to automate testing, building, and deployment processes. This ensures code quality, rapid feedback, and consistent deployments across the development lifecycle.

## Workflows Configured

### 1. **test.yml** - Run Unit Tests
**Triggers:** Pull requests and pushes to `develop` and `main` branches

**Jobs:**
- **Backend Unit Tests**
  - Sets up PostgreSQL and MongoDB services
  - Installs Node.js dependencies
  - Runs linting, type checks, and unit tests
  - Uploads coverage reports to Codecov

- **Frontend Unit Tests**
  - Installs React Native dependencies
  - Runs component and integration tests
  - Uploads coverage reports to Codecov

**Key Features:**
- Parallel test execution for speed
- Database services with health checks
- Automatic coverage tracking
- Test failure notifications

### 2. **lint-typecheck.yml** - Linting & Type Checks
**Triggers:** Pull requests and pushes to `develop` and `main` branches

**Jobs:**
- **Backend Linting & Type Checks**
  - ESLint for code style
  - TypeScript type checking
  - Prettier code formatting checks

- **Frontend Linting & Type Checks**
  - ESLint for React code style
  - TypeScript type checking
  - Prettier code formatting checks

- **Security & Dependencies**
  - NPM audit for vulnerabilities
  - Dependency review for new packages
  - Supply chain security checks

**Key Features:**
- Multiple linting tools for comprehensive coverage
- Security vulnerability scanning
- Automatic dependency analysis
- Non-blocking warnings (continues even if issues found)

### 3. **build.yml** - Build APKs (iOS & Android)
**Triggers:** Pushes to `develop` and `main` branches (when frontend changes), manual trigger via workflow_dispatch

**Jobs:**
- **Build Android APK**
  - Sets up Java 11 for Android build
  - Installs dependencies
  - Builds APK for distribution
  - Uploads artifact with 30-day retention

- **Build iOS App**
  - Runs on macOS latest
  - Sets up Ruby for CocoaPods
  - Builds IPA for distribution
  - Uploads artifact with 30-day retention

**Key Features:**
- Cross-platform builds (Ubuntu for Android, macOS for iOS)
- Artifact retention for easy download
- Build logs for debugging
- Graceful error handling

### 4. **deploy.yml** - Deploy to AWS Staging
**Triggers:** Pushes to `develop` branch (when backend changes), manual trigger via workflow_dispatch

**Jobs:**
- **Build Backend Docker Image**
  - Runs backend tests
  - Builds Node.js application
  - Creates Docker image
  - Pushes to Amazon ECR

- **Deploy to ECS**
  - Pulls latest task definition
  - Updates with new image
  - Deploys to ECS cluster
  - Waits for service stability

- **Post-Deployment Tests**
  - Waits 30 seconds for service to stabilize
  - Runs health checks
  - Provides deployment notifications

**Key Features:**
- Containerized deployment
- Automatic ECS task definition updates
- Service stability monitoring
- AWS credentials using GitHub Secrets

## Required Setup

### 1. GitHub Secrets Configuration

Add these secrets to your GitHub repository (Settings → Secrets and variables → Actions):

#### AWS Deployment Secrets:
```
AWS_ACCESS_KEY_ID          - AWS IAM user access key
AWS_SECRET_ACCESS_KEY      - AWS IAM user secret key
```

#### Optional but Recommended:
```
CODECOV_TOKEN              - For coverage report uploads
SLACK_WEBHOOK_URL          - For Slack notifications
```

### 2. AWS Configuration

**Required IAM Permissions:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ecr:GetAuthorizationToken",
        "ecr:BatchCheckLayerAvailability",
        "ecr:GetDownloadUrlForLayer",
        "ecr:PutImage",
        "ecr:InitiateLayerUpload",
        "ecr:UploadLayerPart",
        "ecr:CompleteLayerUpload"
      ],
      "Resource": "arn:aws:ecr:*:*:repository/ethioxplore-backend"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ecs:DescribeServices",
        "ecs:DescribeTaskDefinition",
        "ecs:DescribeTasks",
        "ecs:ListTasks",
        "ecs:RegisterTaskDefinition",
        "ecs:UpdateService"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "iam:PassRole"
      ],
      "Resource": "*"
    }
  ]
}
```

**AWS Resources Needed:**
- ECR Repository: `ethioxplore-backend`
- ECS Cluster: `ethioxplore-staging`
- ECS Service: `ethioxplore-backend-service`
- ECS Task Definition: `ethioxplore-backend-task`

### 3. Backend Configuration

Ensure your `backend/package.json` includes these scripts:

```json
{
  "scripts": {
    "test": "jest --coverage",
    "lint": "eslint src --ext .ts,.js",
    "typecheck": "tsc --noEmit",
    "format:check": "prettier --check .",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "eslint": "^8.0.0",
    "@typescript-eslint/eslint-plugin": "^5.0.0",
    "jest": "^29.0.0",
    "prettier": "^3.0.0"
  }
}
```

### 4. Frontend Configuration

Ensure your `frontend/package.json` includes these scripts:

```json
{
  "scripts": {
    "test": "jest --coverage",
    "lint": "eslint src --ext .ts,.tsx,.js,.jsx",
    "typecheck": "tsc --noEmit",
    "format:check": "prettier --check .",
    "build:android": "react-native build-android",
    "build:ios": "react-native build-ios"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "eslint": "^8.0.0",
    "@typescript-eslint/eslint-plugin": "^5.0.0",
    "jest": "^29.0.0",
    "prettier": "^3.0.0"
  }
}
```

## Workflow Triggers & Execution

### Automatic Triggers:
- **Tests & Linting**: Run on every PR and push to develop/main
- **Build APKs**: Run on pushes to develop/main (with frontend changes)
- **Deploy to Staging**: Run on pushes to develop (with backend changes)

### Manual Triggers:
All workflows can be manually triggered via GitHub UI:
1. Go to **Actions** tab
2. Select the workflow
3. Click **Run workflow**
4. Confirm

## Debugging Build Failures

### Common Issues & Solutions:

#### ❌ Test Failures
```bash
# Check test output in GitHub Actions logs
# Locally reproduce with:
cd backend
npm test
```

#### ❌ Linting Errors
```bash
# Fix ESLint issues:
npm run lint -- --fix

# Check formatting:
npm run format:check
```

#### ❌ TypeScript Errors
```bash
# Run type checks locally:
npm run typecheck

# Check tsconfig.json for configuration issues
```

#### ❌ Build Failures (Android/iOS)
- Check Gradle/CocoaPods cache issues
- Verify Node version compatibility
- Check native dependencies

#### ❌ AWS Deployment Failures
- Verify AWS credentials in GitHub Secrets
- Check IAM permissions
- Verify ECS cluster/service names
- Review CloudWatch logs in AWS console

## Team Guidelines

### For Developers:

1. **Before Pushing Code:**
   ```bash
   npm run lint -- --fix    # Fix linting issues
   npm run typecheck        # Check types
   npm test                 # Run tests locally
   ```

2. **Review CI/CD Failures:**
   - Click the red ❌ on your PR
   - Click "Details" on failed workflow
   - Review the logs to identify issues
   - Fix locally and push again

3. **Merge Requirements:**
   - ✅ All tests passing
   - ✅ Linting and type checks passing
   - ✅ Code review approval
   - ✅ No merge conflicts

### For DevOps/Release Manager:

1. **Monitoring Deployments:**
   - Check **Actions** tab for workflow status
   - Monitor ECS cluster for service health
   - Review CloudWatch logs for errors

2. **Rollback Procedure:**
   ```bash
   # If deployment has issues, manually revert in ECS:
   aws ecs update-service \
     --cluster ethioxplore-staging \
     --service ethioxplore-backend-service \
     --force-new-deployment
   ```

3. **Scaling:**
   - Update ECS task definition if capacity increases
   - Monitor resource usage in CloudWatch

## Performance Metrics

**Typical Execution Times:**
- Unit Tests: 5-10 minutes
- Linting & Type Checks: 3-5 minutes
- Build Android APK: 15-20 minutes
- Build iOS App: 20-30 minutes
- AWS Deployment: 10-15 minutes

## Future Enhancements

- [ ] Slack notifications on build failures
- [ ] Automated security scanning (SAST)
- [ ] Code quality gates with SonarQube
- [ ] Automatic versioning and releases
- [ ] Load testing on staging after deployment
- [ ] Performance benchmarking
- [ ] Database migration validation

## Support & Troubleshooting

For issues with CI/CD workflows:
1. Check GitHub Actions logs
2. Review this documentation
3. Check workflow file syntax
4. Consult team lead
5. Open issue in repository with error details

---

**Last Updated:** May 25, 2026  
**Maintained by:** DevOps Team

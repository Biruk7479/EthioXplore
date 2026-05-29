# AWS Configuration Guide for EthioXplore Deployment

## Prerequisites

- AWS Account with appropriate permissions
- AWS CLI installed locally (v2.x+)
- Docker installed locally
- GitHub Personal Access Token (for secret configuration)

## AWS Resources Setup

### 1. Create ECR Repository

```bash
aws ecr create-repository \
  --repository-name ethioxplore-backend \
  --region us-east-1

# Output: Note the repositoryUri for later use
```

### 2. Create ECS Cluster

```bash
aws ecs create-cluster \
  --cluster-name ethioxplore-staging \
  --region us-east-1
```

### 3. Create ECS Task Definition

Create a file `task-definition.json`:

```json
{
  "family": "ethioxplore-backend-task",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "containerDefinitions": [
    {
      "name": "ethioxplore-backend",
      "image": "YOUR_AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ethioxplore-backend:latest",
      "essential": true,
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "staging"
        },
        {
          "name": "DATABASE_URL",
          "value": "YOUR_POSTGRES_STAGING_URL"
        },
        {
          "name": "MONGODB_URI",
          "value": "YOUR_MONGODB_STAGING_URI"
        },
        {
          "name": "REDIS_URL",
          "value": "YOUR_REDIS_STAGING_URL"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/ethioxplore-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ],
  "executionRoleArn": "arn:aws:iam::YOUR_AWS_ACCOUNT_ID:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::YOUR_AWS_ACCOUNT_ID:role/ecsTaskRole"
}
```

Register the task definition:

```bash
aws ecs register-task-definition \
  --cli-input-json file://task-definition.json \
  --region us-east-1
```

### 4. Create CloudWatch Logs Group

```bash
aws logs create-log-group \
  --log-group-name /ecs/ethioxplore-backend \
  --region us-east-1
```

### 5. Create ECS Service

```bash
aws ecs create-service \
  --cluster ethioxplore-staging \
  --service-name ethioxplore-backend-service \
  --task-definition ethioxplore-backend-task \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxxxx],securityGroups=[sg-xxxxx],assignPublicIp=ENABLED}" \
  --region us-east-1
```

## IAM Setup

### 1. Create IAM Role for GitHub Actions

Create a new IAM user for GitHub Actions:

```bash
aws iam create-user --user-name github-actions

aws iam create-access-key --user-name github-actions
# Save the AccessKeyId and SecretAccessKey
```

### 2. Attach Policies

Create an inline policy for the GitHub user:

```bash
cat > /tmp/github-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ecr:GetAuthorizationToken"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ecr:BatchCheckLayerAvailability",
        "ecr:GetDownloadUrlForLayer",
        "ecr:BatchGetImage",
        "ecr:PutImage",
        "ecr:InitiateLayerUpload",
        "ecr:UploadLayerPart",
        "ecr:CompleteLayerUpload"
      ],
      "Resource": "arn:aws:ecr:us-east-1:YOUR_AWS_ACCOUNT_ID:repository/ethioxplore-backend"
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
      "Resource": [
        "arn:aws:iam::YOUR_AWS_ACCOUNT_ID:role/ecsTaskExecutionRole",
        "arn:aws:iam::YOUR_AWS_ACCOUNT_ID:role/ecsTaskRole"
      ]
    }
  ]
}
EOF

aws iam put-user-policy \
  --user-name github-actions \
  --policy-name github-actions-policy \
  --policy-document file:///tmp/github-policy.json
```

### 3. Create ECS Task Execution Role

```bash
cat > /tmp/trust-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "ecs-tasks.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

aws iam create-role \
  --role-name ecsTaskExecutionRole \
  --assume-role-policy-document file:///tmp/trust-policy.json

aws iam attach-role-policy \
  --role-name ecsTaskExecutionRole \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy

# Create inline policy for CloudWatch Logs
aws iam put-role-policy \
  --role-name ecsTaskExecutionRole \
  --policy-name ecs-task-execution-policy \
  --policy-document '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Action": [
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ],
        "Resource": "arn:aws:logs:us-east-1:YOUR_AWS_ACCOUNT_ID:log-group:/ecs/ethioxplore-backend:*"
      }
    ]
  }'
```

### 4. Create ECS Task Role

```bash
aws iam create-role \
  --role-name ecsTaskRole \
  --assume-role-policy-document file:///tmp/trust-policy.json

# Add any additional permissions your application needs
# Example: S3 access for file uploads
aws iam attach-role-policy \
  --role-name ecsTaskRole \
  --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess
```

## GitHub Repository Configuration

### 1. Add AWS Credentials to GitHub Secrets

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add the following secrets:

| Secret Name | Value |
|------------|-------|
| `AWS_ACCESS_KEY_ID` | AccessKeyId from step 1 |
| `AWS_SECRET_ACCESS_KEY` | SecretAccessKey from step 1 |

### 2. Verify Secrets Are Set

```bash
# These should be accessible in GitHub Actions workflows
# Do NOT commit them to the repository
```

## Database Setup for Staging

### 1. PostgreSQL (AWS RDS)

```bash
aws rds create-db-instance \
  --db-instance-identifier ethioxplore-staging-postgres \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password YOUR_SECURE_PASSWORD \
  --allocated-storage 20 \
  --region us-east-1
```

### 2. MongoDB Atlas

- Sign up at https://www.mongodb.com/cloud/atlas
- Create a cluster for staging
- Get connection string: `mongodb+srv://user:password@cluster.mongodb.net/ethioxplore-staging`

### 3. Redis (AWS ElastiCache)

```bash
aws elasticache create-cache-cluster \
  --cache-cluster-id ethioxplore-staging-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1 \
  --region us-east-1
```

## Monitoring & Logging

### 1. CloudWatch Dashboard

Create a dashboard to monitor your deployment:

```bash
aws cloudwatch put-dashboard \
  --dashboard-name ethioxplore-staging \
  --dashboard-body '{
    "widgets": [
      {
        "type": "metric",
        "properties": {
          "metrics": [
            ["AWS/ECS", "CPUUtilization", {"stat": "Average"}],
            [".", "MemoryUtilization", {"stat": "Average"}]
          ],
          "period": 300,
          "stat": "Average",
          "region": "us-east-1",
          "title": "ECS Task Metrics"
        }
      }
    ]
  }'
```

### 2. View Logs

```bash
# Stream logs in real-time
aws logs tail /ecs/ethioxplore-backend --follow

# View logs from last hour
aws logs get-log-events \
  --log-group-name /ecs/ethioxplore-backend \
  --log-stream-name ecs/ethioxplore-backend-task/xxxxx
```

## Deployment Verification

### 1. Check Service Status

```bash
aws ecs describe-services \
  --cluster ethioxplore-staging \
  --services ethioxplore-backend-service \
  --region us-east-1
```

### 2. View Running Tasks

```bash
aws ecs list-tasks \
  --cluster ethioxplore-staging \
  --region us-east-1

# Get task details
aws ecs describe-tasks \
  --cluster ethioxplore-staging \
  --tasks arn:aws:ecs:us-east-1:ACCOUNT_ID:task/ethioxplore-staging/xxxxx
```

## Cost Estimation (Monthly)

- **ECS Fargate**: ~$10-15 (256 CPU, 512 MB memory)
- **RDS PostgreSQL**: ~$25-50 (db.t3.micro)
- **ElastiCache Redis**: ~$15-20 (cache.t3.micro)
- **ECR Storage**: ~$5-10 (image storage)
- **Total Estimated**: ~$60-95/month

## Security Best Practices

1. ✅ Use AWS Secrets Manager for sensitive data
2. ✅ Enable VPC security groups for network isolation
3. ✅ Use IAM roles with minimal permissions (least privilege)
4. ✅ Enable CloudTrail for audit logging
5. ✅ Use encrypted connections (HTTPS, TLS)
6. ✅ Rotate credentials regularly
7. ✅ Enable AWS Shield and WAF for additional protection

## Troubleshooting

### Task Fails to Start

```bash
# Check task logs
aws ecs describe-tasks --cluster ethioxplore-staging --tasks <task-arn>

# Check CloudWatch logs
aws logs tail /ecs/ethioxplore-backend --follow
```

### Deployment Times Out

- Increase health check grace period in service configuration
- Verify security group allows inbound traffic on port 3000
- Check application startup time

### Out of Memory Errors

- Increase task memory in task definition
- Update service to use new task definition
- Re-register task definition with larger memory

---

**Last Updated:** May 25, 2026  
**Maintained by:** DevOps Team

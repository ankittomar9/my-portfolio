// Declarative Jenkinsfile — Enterprise CI/CD Mirror (DevOps Showcase)
// Production $0/month deploys run via .github/workflows/ci-cd.yml -> Vercel Hobby.
// All verification gates mirror ci-cd.yml exactly (G3/G4/G5/Q1/Q10/B8).

pipeline {
  agent any

  options {
    disableConcurrentBuilds()
    timestamps()
    timeout(time: 15, unit: 'MINUTES')
  }

  environment {
    CI = 'true'
    TF_IN_AUTOMATION = 'true'
    NODE_ENV = 'production'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Parallel Quality Gates') {
      parallel {
        stage('Frontend Build, Lint & Vitest (G3)') {
          steps {
            dir('frontend') {
              sh 'npm ci'
              sh 'npm run lint'
              sh 'npm test -- --run'
              sh 'npm run build'
              sh '''
                PATTERN='#[0-9a-fA-F]{6}(?![0-9a-zA-Z_-])|#[0-9a-fA-F]{8}(?![0-9a-zA-Z_-])'
                if grep -rnP "$PATTERN" src --include='*.ts' --include='*.tsx' --exclude='DesignContext.tsx' --exclude-dir='__tests__'; then
                  echo "ERROR: Hardcoded hex color detected!"
                  exit 1
                fi
                PALETTE='(bg|text|border|ring|from|to|via|divide|fill|stroke)-(black|white|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(-[0-9]+)?(/[0-9]+)?\\b'
                if grep -rnE "$PALETTE" src --include='*.tsx' --exclude-dir='__tests__'; then
                  echo "ERROR: Banned Tailwind palette class detected!"
                  exit 1
                fi
              '''
            }
          }
        }

        stage('Backend FastAPI, Sync & pytest (G4)') {
          steps {
            sh 'diff -u <(grep -v "^#" requirements.txt) <(grep -v "^#" api/requirements.txt)'
            sh 'diff -u <(grep -v "^#" requirements.txt) <(grep -v "^#" backend/requirements.txt)'
            sh 'python3 -m pip install --upgrade pip'
            sh 'pip3 install -r requirements.txt pytest'
            sh 'python3 -c "import api.index; assert api.index.app is not None"'
            sh 'python3 -m pytest backend/tests -v'
          }
        }

        stage('Secret & Privacy Scan (G5)') {
          steps {
            sh '''
              if git grep -InE '(\\+91[[:space:]-]?[0-9]{10}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|vercel_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]+|hooks\\.slack\\.com/services/|discord(app)?\\.com/api/webhooks/|-----BEGIN [A-Z ]*PRIVATE KEY-----)' -- . ':!docs/media/' ':!collab/qwen/evidence/' ':!collab/z/evidence/' ':!.github/workflows/ci-cd.yml' ':!Jenkinsfile'; then
                echo "ERROR: Potential secret or phone number leaked!"
                exit 1
              fi
            '''
          }
        }

        stage('Terraform Validate (IaC)') {
          steps {
            dir('infra/terraform') {
              sh 'terraform fmt -check -recursive'
              sh 'terraform init -backend=false'
              sh 'terraform validate'
            }
          }
        }
      }
    }

    stage('Deploy to Vercel Production') {
      when {
        branch 'master'
      }
      steps {
        withCredentials([
          string(credentialsId: 'vercel-token', variable: 'VERCEL_TOKEN'),
          string(credentialsId: 'vercel-org-id', variable: 'VERCEL_ORG_ID'),
          string(credentialsId: 'vercel-project-id', variable: 'VERCEL_PROJECT_ID')
        ]) {
          sh 'npx --yes vercel@41.4.1 pull --yes --environment=production --token="$VERCEL_TOKEN"'
          sh 'npx --yes vercel@41.4.1 build --prod --token="$VERCEL_TOKEN"'
          sh 'npx --yes vercel@41.4.1 deploy --prebuilt --prod --token="$VERCEL_TOKEN"'
        }
      }
    }
  }

  post {
    success {
      echo 'Pipeline GREEN: all verification gates passed.'
    }
    failure {
      echo 'Pipeline FAILED: inspect stage logs before merging or deploying.'
    }
  }
}

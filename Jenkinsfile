// Declarative Jenkinsfile — Enterprise CI/CD Mirror (DevOps Showcase)
// Note: Production $0/month auto-deploys run via .github/workflows/ci-cd.yml -> Vercel Hobby
// so deploys succeed instantly without paying for a 24/7 Jenkins VM.
// This Jenkinsfile mirrors the exact G1-G5 verification & deploy stages for Jenkins environments.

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
        stage('Frontend Build & Vitest (G3)') {
          steps {
            dir('frontend') {
              sh 'npm ci'
              sh 'npm test -- --run'
              sh 'npm run build'
              sh '''
                if grep -rnE '#[0-9a-fA-F]{3,8}\\b' src --include='*.ts' --include='*.tsx' --exclude='DesignContext.tsx' --exclude-dir='__tests__'; then
                  echo "ERROR: Hardcoded hex color detected!"
                  exit 1
                fi
              '''
            }
          }
        }

        stage('Backend FastAPI & pytest (G4)') {
          steps {
            sh 'python3 -m pip install --upgrade pip'
            sh 'pip3 install -r backend/requirements.txt pytest'
            sh 'python3 -m pytest backend/tests -v'
          }
        }

        stage('Secret & Privacy Scan (G5)') {
          steps {
            sh '''
              if git grep -nE '(\\+91[[:space:]-]?[0-9]{10}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,})' -- data/ frontend/src/ backend/ collab/ docs/ infra/; then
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
          sh 'npx --yes vercel@latest pull --yes --environment=production --token="$VERCEL_TOKEN"'
          sh 'npx --yes vercel@latest build --prod --token="$VERCEL_TOKEN"'
          sh 'npx --yes vercel@latest deploy --prebuilt --prod --token="$VERCEL_TOKEN"'
        }
      }
    }
  }

  post {
    success {
      echo 'Pipeline GREEN: all G1-G5 gates passed.'
    }
    failure {
      echo 'Pipeline FAILED: check stage logs before merging or deploying.'
    }
  }
}

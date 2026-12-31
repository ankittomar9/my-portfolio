terraform {
  required_version = ">= 1.6.0"

  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "~> 2.0"
    }
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 4.45"
    }
  }
}

provider "vercel" {
  api_token = var.vercel_api_token
}

provider "cloudflare" {
  api_token = var.cloudflare_api_token
}

resource "vercel_project" "portfolio" {
  name             = var.project_name
  framework        = "vite"
  build_command    = "cd frontend && npm ci && npm run build"
  output_directory = "frontend/dist"

  git_repository = {
    type              = "github"
    repo              = var.github_repo
    production_branch = "master"
  }

  environment = [
    {
      key    = "ALLOWED_ORIGINS"
      value  = var.allowed_origins
      target = ["production", "preview"]
    },
    {
      key    = "ALLOW_LOCAL_INBOX"
      value  = "false"
      target = ["production", "preview"]
    }
  ]
}

# Optional Cloudflare DNS + Rate-Limit / Bot Protection ($0 Free Plan)
# Enable by setting enable_cloudflare = true once your Student Pack .me domain is attached.
resource "cloudflare_record" "portfolio_root" {
  count   = var.enable_cloudflare ? 1 : 0
  zone_id = var.cloudflare_zone_id
  name    = "@"
  content = "cname.vercel-dns.com"
  type    = "CNAME"
  proxied = true
  comment = "Managed by Terraform — Retro Gaming Portfolio"
}

resource "cloudflare_ruleset" "bot_protection" {
  count       = var.enable_cloudflare ? 1 : 0
  zone_id     = var.cloudflare_zone_id
  name        = "Portfolio Bot & Abuse Protection"
  description = "Free-tier rate limiting for contact and admin routes"
  kind        = "zone"
  phase       = "http_ratelimit"

  rules {
    action      = "block"
    description = "Limit burst hits on /api/v1/contact, /api/v1/admin/*, and /api/v1/hit"
    enabled     = true
    expression  = "(http.request.uri.path contains \"/api/v1/contact\") or (http.request.uri.path contains \"/api/v1/admin\") or (http.request.uri.path contains \"/api/v1/hit\")"

    ratelimit {
      characteristics     = ["cf.colo.id", "ip.src"]
      period              = 60
      requests_per_period = 30
      mitigation_timeout  = 60
    }
  }
}

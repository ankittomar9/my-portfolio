variable "vercel_api_token" {
  description = "Vercel API token (supply via TF_VAR_vercel_api_token or HCP Terraform secret — never commit)."
  type        = string
  sensitive   = true
  default     = ""
}

variable "project_name" {
  description = "Vercel project slug."
  type        = string
  default     = "ankit-retro-portfolio"
}

variable "github_repo" {
  description = "GitHub repository in owner/name format."
  type        = string
  default     = "ankittomar9/my-portfolio"
}

variable "allowed_origins" {
  description = "Comma-separated CORS allowlist for the FastAPI backend."
  type        = string
  default     = "https://ankit-retro-portfolio.vercel.app"
}

variable "enable_cloudflare" {
  description = "Set true once you attach a custom domain (e.g. GitHub Student Pack .me domain) on Cloudflare."
  type        = bool
  default     = false
}

variable "cloudflare_api_token" {
  description = "Cloudflare API token with DNS + WAF edit permissions (never commit)."
  type        = string
  sensitive   = true
  default     = ""
}

variable "cloudflare_zone_id" {
  description = "Cloudflare Zone ID for your custom domain."
  type        = string
  default     = ""
}

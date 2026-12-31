output "vercel_project_id" {
  description = "Provisioned Vercel project ID."
  value       = vercel_project.portfolio.id
}

output "vercel_project_name" {
  description = "Provisioned Vercel project name."
  value       = vercel_project.portfolio.name
}

output "cloudflare_dns_enabled" {
  description = "Whether Cloudflare DNS proxy and bot rate-limit rules are active."
  value       = var.enable_cloudflare
}

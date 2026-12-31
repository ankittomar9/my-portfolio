# Zero-Cost Infrastructure as Code (`infra/terraform/`)

Provisions the **Vercel Hobby** project (`$0/mo`) and optional **Cloudflare Free DNS + Bot Rate-Limiting Ruleset** (`$0/mo`) without paying for any cloud VM.

## Validate Locally (No Credentials Required)
```bash
cd infra/terraform
terraform fmt -check -recursive
terraform init -backend=false
terraform validate
```

## Apply (Once You Ready Tokens)
Supply secrets strictly via environment variables (Rule G5 — never commit `.tfvars` or tokens):
```bash
export TF_VAR_vercel_api_token="your_vercel_token"
# Optional when attaching a custom Student Pack .me domain via Cloudflare:
# export TF_VAR_enable_cloudflare="true"
# export TF_VAR_cloudflare_api_token="your_cf_token"
# export TF_VAR_cloudflare_zone_id="your_zone_id"

terraform init
terraform plan
terraform apply
```

For free remote state, use **HCP Terraform Free** (up to 500 managed resources) or **Cloudflare R2** free tier.

variable "do_token" {
  description = "DigitalOcean API token"
  type        = string
  sensitive   = true
}

variable "ssh_public_key_path" {
  description = "Path to SSH public key file"
  type        = string
  default     = "~/.ssh/id_rsa.pub"
}

variable "region" {
  description = "DigitalOcean region"
  type        = string
  default     = "nyc3"
}

variable "droplet_size" {
  description = "Droplet size/plan"
  type        = string
  default     = "s-1vcpu-2gb" # $12/month, suitable for small-medium load
}

variable "enable_backups" {
  description = "Enable automatic backups (adds 20% to cost)"
  type        = bool
  default     = false
}

variable "github_repo" {
  description = "GitHub repository URL for cloning project"
  type        = string
  default     = ""
}

variable "ssh_allowed_ips" {
  description = "IP addresses allowed to SSH (use your public IP or 0.0.0.0/0 for all)"
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "api_allowed_ips" {
  description = "IP addresses allowed to access API directly (for Arduino)"
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "use_reserved_ip" {
  description = "Use a reserved (floating) IP address"
  type        = bool
  default     = false
}

variable "domain" {
  description = "Domain name for DNS record (leave empty to skip)"
  type        = string
  default     = ""
}

variable "subdomain" {
  description = "Subdomain for DNS record"
  type        = string
  default     = "racing"
}

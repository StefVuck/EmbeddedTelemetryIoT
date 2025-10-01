output "droplet_ip" {
  description = "Public IP address of the droplet"
  value       = digitalocean_droplet.racing_server.ipv4_address
}

output "reserved_ip" {
  description = "Reserved IP address (if enabled)"
  value       = var.use_reserved_ip ? digitalocean_reserved_ip.racing_ip[0].ip_address : null
}

output "droplet_id" {
  description = "Droplet ID"
  value       = digitalocean_droplet.racing_server.id
}

output "vpc_id" {
  description = "VPC ID"
  value       = data.digitalocean_vpc.default.id
}

output "ssh_connection" {
  description = "SSH connection command"
  value       = "ssh root@${digitalocean_droplet.racing_server.ipv4_address}"
}

output "dashboard_url" {
  description = "Dashboard URL"
  value       = var.domain != "" ? "https://${var.subdomain}.${var.domain}" : "http://${digitalocean_droplet.racing_server.ipv4_address}"
}

output "api_url" {
  description = "API URL for Arduino"
  value       = var.domain != "" ? "https://${var.subdomain}.${var.domain}/api" : "http://${digitalocean_droplet.racing_server.ipv4_address}:8000"
}

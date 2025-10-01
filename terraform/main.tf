terraform {
  required_version = ">= 1.0"

  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "~> 2.0"
    }
  }
}

# Provider configuration
provider "digitalocean" {
  token = var.do_token
}

# SSH Key for accessing the droplet
resource "digitalocean_ssh_key" "default" {
  name       = "racing-telemetry-key"
  public_key = file(var.ssh_public_key_path)
}

# Use existing default VPC (don't create/manage)
data "digitalocean_vpc" "default" {
  region = var.region
}

# Create the droplet
resource "digitalocean_droplet" "racing_server" {
  name      = "racing-telemetry-server"
  size      = var.droplet_size
  image     = "docker-20-04"
  region    = var.region
  vpc_uuid  = data.digitalocean_vpc.default.id
  ssh_keys  = [digitalocean_ssh_key.default.fingerprint]

  # Enable backups (optional, adds cost)
  backups = var.enable_backups

  # User data script to set up the server
  user_data = templatefile("${path.module}/cloud-init.yaml", {
    github_repo = var.github_repo
  })

  tags = ["racing", "telemetry", "production"]
}

# Firewall rules
resource "digitalocean_firewall" "racing_firewall" {
  name = "racing-telemetry-firewall"

  droplet_ids = [digitalocean_droplet.racing_server.id]

  # SSH access
  inbound_rule {
    protocol         = "tcp"
    port_range       = "22"
    source_addresses = var.ssh_allowed_ips
  }

  # HTTP access
  inbound_rule {
    protocol         = "tcp"
    port_range       = "80"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }

  # HTTPS access
  inbound_rule {
    protocol         = "tcp"
    port_range       = "443"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }

  # API direct access (optional, for debugging)
  inbound_rule {
    protocol         = "tcp"
    port_range       = "8000"
    source_addresses = var.api_allowed_ips
  }

  # Allow all outbound traffic
  outbound_rule {
    protocol              = "tcp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "udp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "icmp"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
}

# Reserved IP for the droplet (optional but recommended)
resource "digitalocean_reserved_ip" "racing_ip" {
  count  = var.use_reserved_ip ? 1 : 0
  region = var.region
}

resource "digitalocean_reserved_ip_assignment" "racing_ip_assignment" {
  count      = var.use_reserved_ip ? 1 : 0
  ip_address = digitalocean_reserved_ip.racing_ip[0].ip_address
  droplet_id = digitalocean_droplet.racing_server.id
}

# DNS record (optional, requires domain)
resource "digitalocean_record" "racing_domain" {
  count  = var.domain != "" ? 1 : 0
  domain = var.domain
  type   = "A"
  name   = var.subdomain
  value  = var.use_reserved_ip ? digitalocean_reserved_ip.racing_ip[0].ip_address : digitalocean_droplet.racing_server.ipv4_address
  ttl    = 300
}

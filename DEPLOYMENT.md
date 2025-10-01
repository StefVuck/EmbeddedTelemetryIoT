# Racing Telemetry System - Deployment Guide

Complete deployment guide for DigitalOcean VM hosting.

---

## Prerequisites

1. **DigitalOcean Account**: Sign up at https://www.digitalocean.com
2. **Terraform Installed**: https://www.terraform.io/downloads
3. **SSH Key**: Generate if needed: `ssh-keygen -t rsa -b 4096`
4. **DigitalOcean API Token**: Get from https://cloud.digitalocean.com/account/api/tokens

---

## Quick Start (Automated Terraform Deployment)

### 1. Configure Terraform

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
nano terraform.tfvars  # Edit with your values
```

**Required settings in `terraform.tfvars`:**
```hcl
do_token = "your-digitalocean-api-token"
ssh_public_key_path = "~/.ssh/id_rsa.pub"
region = "nyc3"
droplet_size = "s-1vcpu-2gb"  # £10/month
```

### 2. Deploy Infrastructure

```bash
# Initialize Terraform
terraform init

# Preview changes
terraform plan

# Deploy
terraform apply
```

**Save the outputs:**
```bash
# Get server IP
terraform output droplet_ip

# Get SSH command
terraform output ssh_connection

# Get API URL (for Arduino)
terraform output api_url
```

### 3. Upload Project Files

```bash
# Copy project to server
scp -r ../*.py ../docker-compose.yml ../Dockerfile.server ../requirements.txt ../nginx root@<DROPLET_IP>:/opt/racing-telemetry/
scp -r ../dashboard root@<DROPLET_IP>:/opt/racing-telemetry/
```

### 4. Start Services

```bash
# SSH into server
ssh root@<DROPLET_IP>

# Navigate to project
cd /opt/racing-telemetry

# Start Docker containers
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 5. Access Dashboard

- **Dashboard**: `http://<DROPLET_IP>`
- **API**: `http://<DROPLET_IP>:8000`
- **API Docs**: `http://<DROPLET_IP>:8000/docs`

---

## Manual Deployment (Without Terraform)

If you prefer to set up manually or Terraform isn't working:

### 1. Create Droplet

1. Go to https://cloud.digitalocean.com/droplets
2. Click "Create Droplet"
3. Choose: **Docker on Ubuntu 20.04** marketplace image
4. Size: **Basic, £10/mo (2GB RAM)**
5. Region: Choose closest to you
6. Add your SSH key
7. Create droplet

### 2. Connect to Server

```bash
ssh root@<DROPLET_IP>
```

### 3. Prepare Server

```bash
# Update system
apt update && apt upgrade -y

# Install docker-compose if not included
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Create project directory
mkdir -p /opt/racing-telemetry
cd /opt/racing-telemetry
```

### 4. Upload Project Files

From your local machine:

```bash
scp -r . root@<DROPLET_IP>:/opt/racing-telemetry/
```

Or clone from Git:

```bash
# On the server
cd /opt/racing-telemetry
git clone <your-repo-url> .
```

### 5. Configure Firewall

```bash
# Allow HTTP, HTTPS, and API
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 8000/tcp
ufw enable
```

### 6. Start Services

```bash
cd /opt/racing-telemetry
docker-compose up -d
```

---

## Arduino Configuration

Update your Arduino code to POST to the server:

```cpp
const char* apiUrl = "http://<DROPLET_IP>:8000/data/arduino-001";

// Example POST request
String payload = "{\"measurements\":{";
payload += "\"voltage\":" + String(voltage) + ",";
payload += "\"rpm\":" + String(rpm);
payload += "}}";

http.begin(apiUrl);
http.addHeader("Content-Type", "application/json");
int httpCode = http.POST(payload);
```

---

## Maintenance Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f dashboard
```

### Restart Services
```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart api
```

### Stop Services
```bash
docker-compose down
```

### Update Deployment
```bash
cd /opt/racing-telemetry
git pull  # If using git
docker-compose down
docker-compose up -d --build
```

### Database Backup
```bash
# Backup database
cp /opt/racing-telemetry/logger_data.db ~/backup-$(date +%Y%m%d).db

# Download to local machine
scp root@<DROPLET_IP>:~/backup-*.db ./backups/
```

### Monitor Resource Usage
```bash
# Container stats
docker stats

# System resources
htop

# Disk usage
df -h
```

---

## Cost Breakdown

### DigitalOcean Droplet Pricing
- **£5/month**: 1GB RAM (minimal, may struggle with Next.js build)
- **£10/month**: 2GB RAM (recommended, handles everything well)
- **£15/month**: 2GB RAM, 2 CPUs (better for concurrent users)

### Optional Add-ons
- **Backups**: +20% (e.g., £2/month for £10 droplet)
- **Reserved IP**: £3/month (static IP that persists)
- **Bandwidth**: 2TB included, then £0.01/GB

### Total Estimated Cost
- **Basic setup**: £10/month
- **With backups + reserved IP**: £15/month

---

## SSL/HTTPS Setup (Optional)

For production, enable HTTPS with Let's Encrypt:

### 1. Point Domain to Server

Create an A record pointing to your droplet IP.

### 2. Install Certbot

```bash
ssh root@<DROPLET_IP>

apt install certbot python3-certbot-nginx -y
```

### 3. Get Certificate

```bash
certbot --nginx -d racing.yourdomain.com
```

### 4. Update nginx.conf

Certbot will automatically configure nginx. Verify:

```bash
nano /opt/racing-telemetry/nginx/nginx.conf
```

### 5. Restart Nginx

```bash
docker-compose restart nginx
```

---

## Troubleshooting

### Services Won't Start

```bash
# Check logs
docker-compose logs

# Check if ports are already in use
netstat -tulpn | grep :8000
netstat -tulpn | grep :3000

# Restart Docker
systemctl restart docker
docker-compose up -d
```

### Can't Connect to API

```bash
# Check firewall
ufw status

# Check if API is running
curl http://localhost:8000/health

# Check from outside
curl http://<DROPLET_IP>:8000/health
```

### Dashboard Shows Old Data

```bash
# Rebuild dashboard
cd /opt/racing-telemetry
docker-compose down
docker-compose up -d --build dashboard
```

### Out of Disk Space

```bash
# Clean up Docker
docker system prune -a

# Check disk usage
df -h

# Clean up old logs
truncate -s 0 /var/lib/docker/containers/*/*-json.log
```

---

## Destroying Infrastructure

When you're done testing or want to remove everything:

```bash
# Using Terraform
cd terraform
terraform destroy

# Manual
# 1. Go to DigitalOcean control panel
# 2. Delete the droplet
# 3. (Optional) Delete reserved IP if created
```


---

## Support & Documentation

- **API Documentation**: `http://<DROPLET_IP>:8000/help`
- **API Interactive Docs**: `http://<DROPLET_IP>:8000/docs`
- **DigitalOcean Docs**: https://docs.digitalocean.com
- **Docker Compose Docs**: https://docs.docker.com/compose/

---

## File Structure

```
/opt/racing-telemetry/
├── server.py              # FastAPI server
├── requirements.txt       # Python dependencies
├── Dockerfile.server      # API Docker config
├── docker-compose.yml     # Full stack orchestration
├── nginx/
│   └── nginx.conf        # Reverse proxy config
├── dashboard/
│   ├── Dockerfile        # Dashboard Docker config
│   └── ...               # Next.js app files
└── data/
    └── logger_data.db    # SQLite database
```

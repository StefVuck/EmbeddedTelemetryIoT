#!/bin/bash

# Racing Telemetry Deployment Script
# Quickly deploy or update the full stack

set -e  # Exit on error

echo "=================================="
echo "Racing Telemetry Deployment Script"
echo "=================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if docker-compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}Error: docker-compose is not installed${NC}"
    echo "Install it with: sudo apt install docker-compose"
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo -e "${RED}Error: Docker is not running${NC}"
    echo "Start it with: sudo systemctl start docker"
    exit 1
fi

echo -e "${GREEN}✓ Prerequisites check passed${NC}"
echo ""

# Parse command line arguments
ACTION=${1:-"up"}

case "$ACTION" in
    up|start)
        echo "Starting services..."
        docker-compose up -d
        ;;

    down|stop)
        echo "Stopping services..."
        docker-compose down
        ;;

    restart)
        echo "Restarting services..."
        docker-compose restart
        ;;

    rebuild)
        echo "Rebuilding and restarting services..."
        docker-compose down
        docker-compose up -d --build
        ;;

    logs)
        echo "Showing logs (Ctrl+C to exit)..."
        docker-compose logs -f
        ;;

    status)
        echo "Service status:"
        docker-compose ps
        ;;

    update)
        echo "Updating from git and redeploying..."
        if [ -d ".git" ]; then
            git pull
            docker-compose down
            docker-compose up -d --build
        else
            echo -e "${YELLOW}Warning: Not a git repository, skipping pull${NC}"
            docker-compose down
            docker-compose up -d --build
        fi
        ;;

    backup)
        BACKUP_FILE="backup-$(date +%Y%m%d-%H%M%S).db"
        echo "Creating database backup: $BACKUP_FILE"
        if [ -f "logger_data.db" ]; then
            cp logger_data.db "$BACKUP_FILE"
            echo -e "${GREEN}✓ Backup created: $BACKUP_FILE${NC}"
        else
            echo -e "${RED}Error: Database file not found${NC}"
            exit 1
        fi
        ;;

    clean)
        echo -e "${YELLOW}Warning: This will remove all containers, images, and volumes${NC}"
        read -p "Are you sure? (yes/no): " -r
        if [[ $REPLY =~ ^[Yy]es$ ]]; then
            docker-compose down -v
            docker system prune -a -f
            echo -e "${GREEN}✓ Cleanup complete${NC}"
        else
            echo "Cleanup cancelled"
        fi
        ;;

    help|--help|-h)
        echo "Usage: ./deploy.sh [command]"
        echo ""
        echo "Commands:"
        echo "  up, start   - Start all services (default)"
        echo "  down, stop  - Stop all services"
        echo "  restart     - Restart all services"
        echo "  rebuild     - Rebuild containers and restart"
        echo "  logs        - Show logs (follow mode)"
        echo "  status      - Show service status"
        echo "  update      - Pull from git and redeploy"
        echo "  backup      - Backup database"
        echo "  clean       - Remove all containers and images"
        echo "  help        - Show this help message"
        exit 0
        ;;

    *)
        echo -e "${RED}Error: Unknown command '$ACTION'${NC}"
        echo "Run './deploy.sh help' for usage information"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}✓ Operation complete${NC}"
echo ""

# Show service status if services were started
if [[ "$ACTION" == "up" || "$ACTION" == "start" || "$ACTION" == "rebuild" || "$ACTION" == "update" ]]; then
    echo "Waiting for services to start..."
    sleep 5

    echo ""
    echo "Service Status:"
    docker-compose ps

    echo ""
    echo "Health Checks:"

    # Check API
    if curl -sf http://localhost:8000/health > /dev/null 2>&1; then
        echo -e "  API:       ${GREEN}✓ Healthy${NC}"
    else
        echo -e "  API:       ${YELLOW}⚠ Starting...${NC}"
    fi

    # Check Dashboard
    if curl -sf http://localhost:3000 > /dev/null 2>&1; then
        echo -e "  Dashboard: ${GREEN}✓ Healthy${NC}"
    else
        echo -e "  Dashboard: ${YELLOW}⚠ Starting...${NC}"
    fi

    echo ""
    echo "Access URLs:"
    echo "  Dashboard: http://localhost:3000"
    echo "  API:       http://localhost:8000"
    echo "  API Docs:  http://localhost:8000/docs"
    echo "  API Help:  http://localhost:8000/help"
fi

echo ""
echo "Run './deploy.sh logs' to view service logs"
echo "Run './deploy.sh help' for more commands"

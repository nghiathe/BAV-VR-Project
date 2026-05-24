#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

# Optional: install Docker (Ubuntu/Debian). Skip if docker already available.
install_docker() {
  if command -v docker >/dev/null 2>&1; then
    echo "Docker already installed."
    return 0
  fi
  echo "Installing Docker..."
  if [ -f /etc/os-release ]; then
    . /etc/os-release
    if [ "$ID" = "ubuntu" ] || [ "$ID" = "debian" ]; then
      sudo apt-get update -qq
      sudo apt-get install -y -qq ca-certificates curl
      sudo install -m 0755 -d /etc/apt/keyrings
      sudo curl -fsSL https://download.docker.com/linux/$ID/gpg -o /etc/apt/keyrings/docker.asc
      sudo chmod a+r /etc/apt/keyrings/docker.asc
      echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/$ID $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
      sudo apt-get update -qq
      sudo apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
      sudo usermod -aG docker "$USER" 2>/dev/null || true
      echo "Docker installed. You may need to log out and back in for group 'docker' to apply."
    else
      echo "Unsupported OS for auto Docker install. Please install Docker manually."
      exit 1
    fi
  else
    echo "Cannot detect OS. Install Docker manually and re-run."
    exit 1
  fi
}

# Create or update .env from .env.example and prompt for secrets
setup_env() {
  if [ ! -f .env.example ]; then
    echo "ERROR: .env.example not found."
    exit 1
  fi
  if [ ! -f .env ]; then
    cp .env.example .env
    echo "Created .env from .env.example."
  fi
  echo "Checking required secrets in .env..."
  if ! grep -q '^POSTGRES_PASSWORD=.\+' .env 2>/dev/null || [ "$(grep ^POSTGRES_PASSWORD= .env 2>/dev/null | cut -d= -f2-)" = "postgres" ]; then
    read -rsp "Enter POSTGRES_PASSWORD (strong, not 'postgres'): " pw
    echo
    sed -i.bak "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$pw/" .env 2>/dev/null || sed -i '' "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$pw/" .env
  fi
  if ! grep -q '^JWT_ACCESS_SECRET=.\+' .env 2>/dev/null || [ "$(grep ^JWT_ACCESS_SECRET= .env 2>/dev/null | cut -d= -f2-)" = "your-jwt-secret-min-32-chars" ]; then
    read -rsp "Enter JWT_ACCESS_SECRET (min 32 chars): " jwt
    echo
    sed -i.bak "s|^JWT_ACCESS_SECRET=.*|JWT_ACCESS_SECRET=$jwt|" .env 2>/dev/null || sed -i '' "s|^JWT_ACCESS_SECRET=.*|JWT_ACCESS_SECRET=$jwt|" .env
  fi
  echo ".env is ready."
}

# Run from project root; optionally install Docker, setup .env, then bootstrap
install_docker
setup_env
chmod +x "$SCRIPT_DIR/devops.sh" 2>/dev/null || true
"$SCRIPT_DIR/devops.sh" vps bootstrap

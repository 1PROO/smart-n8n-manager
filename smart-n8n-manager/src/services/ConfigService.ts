// /src/services/ConfigService.ts

import { Tunnel, N8nConfig } from '../types';
import { FileManager, Logger } from '../utils/helpers';
import path from 'path';

export class ConfigService {
  /**
   * Generate cloudflared config.yml content
   */
  static generateConfigYml(tunnel: Tunnel): string {
    const { name, tunnelId, domain, port } = tunnel;
    const credPath = path.join(FileManager.getCloudflaredConfigDir(), `${tunnelId}.json`);

    return `# Cloudflared Configuration for ${name}
# Generated automatically by Smart n8n Manager

tunnel: ${tunnelId}
credentials-file: ${credPath}

# Ingress rules
ingress:
  - hostname: ${domain}
    service: http://localhost:${port}
  - service: http_status:404

# Logging
logLevel: info
`;
  }

  /**
   * Generate Windows .bat file for n8n
   */
  static generateBatFile(tunnel: Tunnel, config: N8nConfig): string {
    const env = this.buildBatEnvironment(tunnel, config);
    const environmentVars = Object.entries(env)
      .map(([key, value]) => `set ${key}=${value}`)
      .join('\n');

    return `@echo off
REM ============================================
REM Smart n8n Manager - Batch File
REM Generated automatically
REM ============================================

REM Set environment variables
${environmentVars}

REM Tunnel Information
REM Domain: ${tunnel.domain}
REM Port: ${tunnel.port}
REM Access URL: http://${tunnel.domain}:${config.N8N_PORT}

REM Start n8n with tunnel
echo Starting n8n with Cloudflare Tunnel...
echo.
echo Tunnel: ${tunnel.name}
echo Domain: ${tunnel.domain}
echo Port: ${config.N8N_PORT}
echo.

REM Start cloudflared tunnel in background
start "Cloudflare Tunnel - ${tunnel.name}" cloudflared tunnel run --config "%USERPROFILE%\\.cloudflared\\${tunnel.name}-config.yml" ${tunnel.name}

REM Wait a moment for tunnel to start
timeout /t 3 /nobreak

REM Start n8n
n8n start

REM Keep window open on exit
pause
`;
  }

  /**
   * Generate Linux/Mac shell script
   */
  static generateShellScript(tunnel: Tunnel, config: N8nConfig): string {
    const env = this.buildBatEnvironment(tunnel, config);
    const environmentVars = Object.entries(env)
      .map(([key, value]) => `export ${key}="${value}"`)
      .join('\n');

    return `#!/bin/bash

# ============================================
# Smart n8n Manager - Shell Script
# Generated automatically
# ============================================

# Set environment variables
${environmentVars}

# Tunnel Information
# Domain: ${tunnel.domain}
# Port: ${tunnel.port}
# Access URL: http://${tunnel.domain}:${config.N8N_PORT}

# Function to cleanup on exit
cleanup() {
    echo "Stopping tunnel..."
    pkill -f "cloudflared tunnel run"
    echo "Stopping n8n..."
    pkill -f "n8n start"
}

trap cleanup EXIT

echo "Starting n8n with Cloudflare Tunnel..."
echo ""
echo "Tunnel: ${tunnel.name}"
echo "Domain: ${tunnel.domain}"
echo "Port: ${config.N8N_PORT}"
echo ""

# Start cloudflared tunnel in background
cloudflared tunnel run --config "$HOME/.cloudflared/${tunnel.name}-config.yml" ${tunnel.name} &

# Wait for tunnel to start
sleep 3

# Start n8n
n8n start
`;
  }

  /**
   * Build environment variables for scripts
   */
  private static buildBatEnvironment(tunnel: Tunnel, config: N8nConfig): Record<string, string> {
    const env: Record<string, string> = {
      N8N_HOST: config.N8N_HOST || '0.0.0.0',
      N8N_PORT: String(config.N8N_PORT || 5678),
      N8N_PROTOCOL: config.N8N_PROTOCOL || 'http',
      DB_TYPE: config.DB_TYPE || 'sqlite',
      TUNNEL_NAME: tunnel.name,
      TUNNEL_DOMAIN: tunnel.domain,
      TUNNEL_PORT: String(tunnel.port),
    };

    if (config.WEBHOOK_URL) {
      env.WEBHOOK_URL = config.WEBHOOK_URL;
    }
    if (config.N8N_EDITOR_BASE_URL) {
      env.N8N_EDITOR_BASE_URL = config.N8N_EDITOR_BASE_URL;
    }

    return env;
  }

  /**
   * Generate default n8n configuration
   */
  static getDefaultN8nConfig(): N8nConfig {
    return {
      N8N_HOST: '0.0.0.0',
      N8N_PORT: 5678,
      N8N_PROTOCOL: 'http',
      WEBHOOK_URL: 'http://localhost:5678',
      DB_TYPE: 'sqlite',
      DB_SQLITE_VACUUM_ON_STARTUP: true,
      DB_SQLITE_POOL_SIZE: 5,
      N8N_RUNNERS_ENABLED: false,
      N8N_BLOCK_ENV_ACCESS_IN_NODE: true,
      N8N_GIT_NODE_DISABLE_BARE_REPOS: false,
      N8N_SECURE_COOKIE: false,
    };
  }

  /**
   * Validate n8n configuration
   */
  static validateConfig(config: N8nConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!config.N8N_HOST) {
      errors.push('N8N_HOST is required');
    }

    if (!config.N8N_PORT || config.N8N_PORT < 1 || config.N8N_PORT > 65535) {
      errors.push('N8N_PORT must be between 1 and 65535');
    }

    if (!['http', 'https'].includes(config.N8N_PROTOCOL)) {
      errors.push('N8N_PROTOCOL must be http or https');
    }

    if (!['sqlite', 'mysql', 'postgres'].includes(config.DB_TYPE)) {
      errors.push('DB_TYPE must be sqlite, mysql, or postgres');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Load configuration from file
   */
  static async loadConfigFromFile(filePath: string): Promise<N8nConfig> {
    try {
      const content = await FileManager.readFile(filePath);
      // Parse YAML or JSON
      const config = JSON.parse(content);
      return config;
    } catch (error) {
      Logger.error(`Error loading config from ${filePath}`, error);
      throw error;
    }
  }

  /**
   * Save configuration to file
   */
  static async saveConfigToFile(filePath: string, config: N8nConfig): Promise<void> {
    try {
      const content = JSON.stringify(config, null, 2);
      await FileManager.writeFile(filePath, content);
      Logger.info(`Configuration saved to ${filePath}`);
    } catch (error) {
      Logger.error(`Error saving config to ${filePath}`, error);
      throw error;
    }
  }
}

export default ConfigService;

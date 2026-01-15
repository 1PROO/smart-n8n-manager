// /src/services/CloudflareService.ts

import { ProcessManager, FileManager, Logger } from '../utils/helpers';
import { Tunnel, TunnelInfo } from '../types';
import path from 'path';
import fs from 'fs/promises';
import { Database } from '../database/Database';

export class CloudflareService {
  private processManager: ProcessManager;
  private db: Database;

  constructor(db: Database) {
    this.processManager = new ProcessManager();
    this.db = db;
  }

  /**
   * Check if user is authenticated with Cloudflare
   */
  async checkAuthentication(): Promise<boolean> {
    try {
      const certPath = FileManager.getCloudflaredCertPath();
      return await FileManager.fileExists(certPath);
    } catch (error) {
      Logger.error('Error checking authentication', error);
      return false;
    }
  }

  /**
   * Remove old/expired certificate
   */
  async removeOldCertificate(): Promise<void> {
    try {
      const certPath = FileManager.getCloudflaredCertPath();
      if (await FileManager.fileExists(certPath)) {
        await FileManager.deleteFile(certPath);
        Logger.info('Old certificate removed');
        await this.db.addLog({
          type: 'info',
          message: 'Cloudflare certificate removed',
          source: 'CloudflareService',
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      Logger.error('Error removing old certificate', error);
      throw error;
    }
  }

  /**
   * Start Cloudflare authentication process
   */
  async authenticate(): Promise<void> {
    try {
      Logger.info('Starting Cloudflare authentication');

      const cloudflaredPath = await FileManager.getCloudflaredPath();
      const configDir = FileManager.getCloudflaredConfigDir();

      await FileManager.ensureDirectories();

      await this.processManager.runCommand(cloudflaredPath, ['tunnel', 'login']);

      Logger.info('Authentication completed successfully');
      await this.db.addLog({
        type: 'success',
        message: 'Cloudflare authentication successful',
        source: 'CloudflareService',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      Logger.error('Authentication failed', error);
      await this.db.addLog({
        type: 'error',
        message: `Authentication failed: ${error}`,
        source: 'CloudflareService',
        timestamp: new Date().toISOString(),
      });
      throw error;
    }
  }

  /**
   * Create a new tunnel
   */
  async createTunnel(name: string, domain: string, port: number = 5678): Promise<Tunnel> {
    try {
      Logger.info(`Creating tunnel: ${name}`);

      const cloudflaredPath = await FileManager.getCloudflaredPath();

      // Create tunnel
      const { stdout } = await this.processManager.runCommand(cloudflaredPath, ['tunnel', 'create', name]);

      // Extract tunnel ID from output
      const tunnelIdMatch = stdout.match(/Tunnel credentials saved to(.*?)(\w{8}-\w{4}-\w{4}-\w{4}-\w{12})/) ||
        stdout.match(/(\w{8}-\w{4}-\w{4}-\w{4}-\w{12})/);

      if (!tunnelIdMatch) {
        throw new Error('Could not extract tunnel ID from output');
      }

      const tunnelId = tunnelIdMatch[tunnelIdMatch.length - 1];

      // Generate config file
      await this.generateConfigFile(name, tunnelId, domain, port);

      // Create DNS record
      await this.createDNSRecord(name, domain);

      // Save to database
      const tunnel = await this.db.addTunnel({
        name,
        domain,
        tunnelId,
        status: 'stopped',
        port,
        config: {
          hostname: domain,
          service: `http://localhost:${port}`,
        },
      });

      Logger.info(`Tunnel created successfully: ${name}`);
      await this.db.addLog({
        type: 'success',
        message: `Tunnel '${name}' created successfully`,
        source: 'CloudflareService',
        timestamp: new Date().toISOString(),
      });

      return tunnel;
    } catch (error) {
      Logger.error(`Error creating tunnel: ${name}`, error);
      await this.db.addLog({
        type: 'error',
        message: `Failed to create tunnel '${name}': ${error}`,
        source: 'CloudflareService',
        timestamp: new Date().toISOString(),
      });
      throw error;
    }
  }

  /**
   * Generate cloudflared config file
   */
  private async generateConfigFile(
    tunnelName: string,
    tunnelId: string,
    domain: string,
    port: number
  ): Promise<void> {
    const credPath = path.join(FileManager.getCloudflaredConfigDir(), `${tunnelId}.json`);

    const config = `tunnel: ${tunnelId}
credentials-file: ${credPath}

ingress:
  - hostname: ${domain}
    service: http://localhost:${port}
  - service: http_status:404
`;

    const configPath = FileManager.getConfigPath(tunnelName);
    await FileManager.writeFile(configPath, config);

    Logger.info(`Config file generated: ${configPath}`);
  }

  /**
   * Create DNS record for domain
   */
  async createDNSRecord(tunnelName: string, domain: string): Promise<void> {
    try {
      const cloudflaredPath = await FileManager.getCloudflaredPath();

      await this.processManager.runCommand(cloudflaredPath, ['tunnel', 'route', 'dns', tunnelName, domain]);

      Logger.info(`DNS record created for ${domain}`);

      // Save domain to database
      await this.db.addDomain(domain);

      await this.db.addLog({
        type: 'success',
        message: `DNS record created for ${domain}`,
        source: 'CloudflareService',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      Logger.error(`Error creating DNS record for ${domain}`, error);
      throw error;
    }
  }

  /**
   * List all tunnels
   */
  async listTunnels(): Promise<Tunnel[]> {
    try {
      const tunnels = await this.db.getAllTunnels();
      return tunnels;
    } catch (error) {
      Logger.error('Error listing tunnels', error);
      throw error;
    }
  }

  /**
   * Get tunnel info
   */
  async getTunnelInfo(tunnelName: string): Promise<TunnelInfo | null> {
    try {
      const cloudflaredPath = await FileManager.getCloudflaredPath();

      const { stdout } = await this.processManager.runCommand(cloudflaredPath, ['tunnel', 'info', tunnelName]);

      // Parse tunnel info from output
      const info: TunnelInfo = {
        id: tunnelName,
        name: tunnelName,
        status: stdout.includes('CONNECTED') ? 'connected' : 'disconnected',
        connections: 0,
        bytesIn: 0,
        bytesOut: 0,
      };

      return info;
    } catch (error) {
      Logger.error(`Error getting tunnel info for ${tunnelName}`, error);
      return null;
    }
  }

  /**
   * Start tunnel
   */
  async startTunnel(tunnelName: string): Promise<void> {
    try {
      Logger.info(`Starting tunnel: ${tunnelName}`);

      const cloudflaredPath = await FileManager.getCloudflaredPath();
      const configPath = FileManager.getConfigPath(tunnelName);

      const process = this.processManager.startProcess(
        `tunnel-${tunnelName}`,
        cloudflaredPath,
        ['tunnel', 'run', '--config', configPath, tunnelName]
      );

      process.on('close', (code) => {
        Logger.warn(`Tunnel ${tunnelName} stopped with code ${code}`);
      });

      // Update tunnel status in database
      const tunnel = await this.db.getTunnelByName(tunnelName);
      if (tunnel) {
        await this.db.updateTunnel(tunnel.id, { status: 'running' });
      }

      Logger.info(`Tunnel started: ${tunnelName}`);
      await this.db.addLog({
        type: 'success',
        message: `Tunnel '${tunnelName}' started`,
        source: 'CloudflareService',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      Logger.error(`Error starting tunnel ${tunnelName}`, error);
      await this.db.addLog({
        type: 'error',
        message: `Failed to start tunnel '${tunnelName}': ${error}`,
        source: 'CloudflareService',
        timestamp: new Date().toISOString(),
      });
      throw error;
    }
  }

  /**
   * Stop tunnel
   */
  async stopTunnel(tunnelName: string): Promise<void> {
    try {
      Logger.info(`Stopping tunnel: ${tunnelName}`);

      this.processManager.stopProcess(`tunnel-${tunnelName}`);

      // Update tunnel status in database
      const tunnel = await this.db.getTunnelByName(tunnelName);
      if (tunnel) {
        await this.db.updateTunnel(tunnel.id, { status: 'stopped' });
      }

      Logger.info(`Tunnel stopped: ${tunnelName}`);
      await this.db.addLog({
        type: 'info',
        message: `Tunnel '${tunnelName}' stopped`,
        source: 'CloudflareService',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      Logger.error(`Error stopping tunnel ${tunnelName}`, error);
      throw error;
    }
  }

  /**
   * Delete tunnel
   */
  async deleteTunnel(tunnelName: string): Promise<void> {
    try {
      Logger.info(`Deleting tunnel: ${tunnelName}`);

      // Stop tunnel if running
      this.processManager.stopProcess(`tunnel-${tunnelName}`);

      const cloudflaredPath = await FileManager.getCloudflaredPath();

      await this.processManager.runCommand(cloudflaredPath, ['tunnel', 'delete', tunnelName]);

      // Delete config file
      const configPath = FileManager.getConfigPath(tunnelName);
      if (await FileManager.fileExists(configPath)) {
        await FileManager.deleteFile(configPath);
      }

      // Delete from database
      const tunnel = await this.db.getTunnelByName(tunnelName);
      if (tunnel) {
        await this.db.deleteTunnel(tunnel.id);
      }

      Logger.info(`Tunnel deleted: ${tunnelName}`);
      await this.db.addLog({
        type: 'success',
        message: `Tunnel '${tunnelName}' deleted`,
        source: 'CloudflareService',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      Logger.error(`Error deleting tunnel ${tunnelName}`, error);
      throw error;
    }
  }

  /**
   * Cleanup all processes
   */
  cleanup(): void {
    this.processManager.cleanupAllProcesses();
  }
}

export default CloudflareService;

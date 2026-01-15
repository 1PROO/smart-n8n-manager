// /src/services/N8nService.ts

import { ProcessManager, FileManager, Logger } from '../utils/helpers';
import { N8nConfig, N8nStatus, ProcessEvent } from '../types';
import { Database } from '../database/Database';
import { EventEmitter } from 'events';
import path from 'path';

export class N8nService extends EventEmitter {
  private processManager: ProcessManager;
  private db: Database;
  private n8nProcess: any;
  private config: N8nConfig;
  private startTime?: Date;

  constructor(db: Database, config: N8nConfig) {
    super();
    this.processManager = new ProcessManager();
    this.db = db;
    this.config = config;
  }

  /**
   * Apply configuration - set environment variables
   */
  setConfig(config: N8nConfig): void {
    this.config = config;
    Logger.info('N8n configuration updated');
  }

  /**
   * Get current configuration
   */
  getConfig(): N8nConfig {
    return this.config;
  }

  /**
   * Start n8n with configuration
   */
  async start(): Promise<void> {
    try {
      if (this.isRunning()) {
        throw new Error('n8n is already running');
      }

      Logger.info('Starting n8n');

      const n8nPath = await this.getN8nPath();
      const env = this.buildEnvironment();

      this.n8nProcess = this.processManager.startProcess('n8n', n8nPath, ['start'], {
        env: { ...process.env, ...env },
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      this.startTime = new Date();

      this.n8nProcess.stdout?.on('data', (data: any) => {
        const message = data.toString();
        Logger.info(`n8n: ${message}`);
        this.emit('process-event', {
          type: 'stdout',
          data: message,
          timestamp: new Date().toISOString(),
        });

        // Check if n8n started successfully
        if (message.includes('n8n ready on')) {
          this.emit('started');
          Logger.info('n8n started successfully');
        }
      });

      this.n8nProcess.stderr?.on('data', (data: any) => {
        const message = data.toString();
        Logger.error(`n8n error: ${message}`);
        this.emit('process-event', {
          type: 'stderr',
          data: message,
          timestamp: new Date().toISOString(),
        });
      });

      this.n8nProcess.on('close', (code: number) => {
        Logger.warn(`n8n process closed with code ${code}`);
        this.emit('stopped');
        this.n8nProcess = null;
        this.startTime = undefined;
      });

      this.n8nProcess.on('error', (error: any) => {
        Logger.error('n8n process error', error);
        this.emit('error', error);
      });

      await this.db.addLog({
        type: 'success',
        message: 'n8n started',
        source: 'N8nService',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      Logger.error('Error starting n8n', error);
      await this.db.addLog({
        type: 'error',
        message: `Failed to start n8n: ${error}`,
        source: 'N8nService',
        timestamp: new Date().toISOString(),
      });
      throw error;
    }
  }

  /**
   * Stop n8n gracefully
   */
  async stop(): Promise<void> {
    try {
      if (!this.isRunning()) {
        Logger.warn('n8n is not running');
        return;
      }

      Logger.info('Stopping n8n');

      this.processManager.stopProcess('n8n');
      this.n8nProcess = null;
      this.startTime = undefined;

      Logger.info('n8n stopped');
      await this.db.addLog({
        type: 'info',
        message: 'n8n stopped',
        source: 'N8nService',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      Logger.error('Error stopping n8n', error);
      throw error;
    }
  }

  /**
   * Restart n8n
   */
  async restart(): Promise<void> {
    try {
      Logger.info('Restarting n8n');

      if (this.isRunning()) {
        await this.stop();
      }

      // Wait before restarting
      await new Promise((resolve) => setTimeout(resolve, 2000));

      await this.start();

      Logger.info('n8n restarted');
    } catch (error) {
      Logger.error('Error restarting n8n', error);
      throw error;
    }
  }

  /**
   * Get n8n status
   */
  async getStatus(): Promise<N8nStatus> {
    return {
      running: this.isRunning(),
      pid: this.n8nProcess?.pid,
      uptime: this.startTime ? Date.now() - this.startTime.getTime() : undefined,
      version: this.config.N8N_PROTOCOL || 'unknown',
      port: this.config.N8N_PORT,
    };
  }

  /**
   * Check if n8n is running
   */
  isRunning(): boolean {
    return this.processManager.isProcessRunning('n8n');
  }

  /**
   * Get n8n logs
   */
  async getLogs(limit: number = 100): Promise<any[]> {
    return this.db.getLogsByType('n8n', limit);
  }

  /**
   * Build environment variables from config
   */
  private buildEnvironment(): Record<string, string> {
    const env: Record<string, string> = {};

    // Required settings
    env.N8N_HOST = this.config.N8N_HOST || '0.0.0.0';
    env.N8N_PORT = String(this.config.N8N_PORT || 5678);
    env.N8N_PROTOCOL = this.config.N8N_PROTOCOL || 'http';
    env.DB_TYPE = this.config.DB_TYPE || 'sqlite';

    // Optional settings
    if (this.config.WEBHOOK_URL) {
      env.WEBHOOK_URL = this.config.WEBHOOK_URL;
    }
    if (this.config.N8N_EDITOR_BASE_URL) {
      env.N8N_EDITOR_BASE_URL = this.config.N8N_EDITOR_BASE_URL;
    }
    if (this.config.DB_SQLITE_VACUUM_ON_STARTUP !== undefined) {
      env.DB_SQLITE_VACUUM_ON_STARTUP = String(this.config.DB_SQLITE_VACUUM_ON_STARTUP);
    }
    if (this.config.DB_SQLITE_POOL_SIZE !== undefined) {
      env.DB_SQLITE_POOL_SIZE = String(this.config.DB_SQLITE_POOL_SIZE);
    }
    if (this.config.N8N_RUNNERS_ENABLED !== undefined) {
      env.N8N_RUNNERS_ENABLED = String(this.config.N8N_RUNNERS_ENABLED);
    }
    if (this.config.N8N_BLOCK_ENV_ACCESS_IN_NODE !== undefined) {
      env.N8N_BLOCK_ENV_ACCESS_IN_NODE = String(this.config.N8N_BLOCK_ENV_ACCESS_IN_NODE);
    }
    if (this.config.N8N_GIT_NODE_DISABLE_BARE_REPOS !== undefined) {
      env.N8N_GIT_NODE_DISABLE_BARE_REPOS = String(this.config.N8N_GIT_NODE_DISABLE_BARE_REPOS);
    }
    if (this.config.N8N_SECURE_COOKIE !== undefined) {
      env.N8N_SECURE_COOKIE = String(this.config.N8N_SECURE_COOKIE);
    }

    // Add any additional custom settings
    for (const [key, value] of Object.entries(this.config)) {
      if (key.startsWith('N8N_') || key.startsWith('DB_') || key.startsWith('WEBHOOK_')) {
        if (!env[key]) {
          env[key] = String(value);
        }
      }
    }

    return env;
  }

  /**
   * Get n8n executable path
   */
  private async getN8nPath(): Promise<string> {
    if (process.platform === 'win32') {
      return 'n8n.cmd';
    }
    return 'n8n';
  }

  /**
   * Cleanup
   */
  cleanup(): void {
    if (this.isRunning()) {
      this.processManager.stopProcess('n8n');
    }
    this.removeAllListeners();
  }
}

export default N8nService;

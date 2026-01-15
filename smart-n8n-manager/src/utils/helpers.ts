// /src/utils/helpers.ts

import { exec, spawn, ChildProcess } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import os from 'os';
import fs from 'fs/promises';

const execAsync = promisify(exec);

export class ProcessManager {
  private processes: Map<string, ChildProcess> = new Map();

  async runCommand(command: string, args: string[] = [], options: any = {}): Promise<{ stdout: string; stderr: string }> {
    return new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        shell: process.platform === 'win32',
        ...options,
      });

      let stdout = '';
      let stderr = '';

      child.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        if (code === 0) {
          resolve({ stdout, stderr });
        } else {
          reject(new Error(stderr || stdout));
        }
      });

      child.on('error', (error) => {
        reject(error);
      });
    });
  }

  async runCommandAsync(command: string): Promise<{ stdout: string; stderr: string }> {
    return execAsync(command);
  }

  startProcess(id: string, command: string, args: string[] = [], options: any = {}): ChildProcess {
    const child = spawn(command, args, {
      shell: process.platform === 'win32',
      ...options,
    });

    this.processes.set(id, child);
    return child;
  }

  stopProcess(id: string): boolean {
    const process = this.processes.get(id);
    if (process) {
      process.kill();
      this.processes.delete(id);
      return true;
    }
    return false;
  }

  getProcess(id: string): ChildProcess | undefined {
    return this.processes.get(id);
  }

  getAllProcesses(): Map<string, ChildProcess> {
    return this.processes;
  }

  isProcessRunning(id: string): boolean {
    const process = this.processes.get(id);
    return process ? !process.killed : false;
  }

  cleanupAllProcesses(): void {
    for (const [, process] of this.processes) {
      if (!process.killed) {
        process.kill();
      }
    }
    this.processes.clear();
  }
}

export class FileManager {
  static async readFile(filePath: string): Promise<string> {
    return fs.readFile(filePath, 'utf-8');
  }

  static async writeFile(filePath: string, content: string): Promise<void> {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, content, 'utf-8');
  }

  static async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  static async deleteFile(filePath: string): Promise<void> {
    await fs.unlink(filePath);
  }

  static async getCloudflaredPath(): Promise<string> {
    if (process.platform === 'win32') {
      return 'cloudflared.exe';
    }
    return 'cloudflared';
  }

  static getCloudflaredConfigDir(): string {
    return path.join(os.homedir(), '.cloudflared');
  }

  static getCloudflaredCertPath(): string {
    return path.join(this.getCloudflaredConfigDir(), 'cert.pem');
  }

  static getCloudflaredTunnelDir(): string {
    return path.join(this.getCloudflaredConfigDir(), 'tunnels');
  }

  static getConfigPath(tunnelName: string): string {
    return path.join(this.getCloudflaredConfigDir(), `${tunnelName}-config.yml`);
  }

  static getDataDir(): string {
    return path.join(os.homedir(), '.smart-n8n-manager');
  }

  static getLogsDir(): string {
    return path.join(this.getDataDir(), 'logs');
  }

  static getBackupDir(): string {
    return path.join(this.getDataDir(), 'backups');
  }

  static async ensureDirectories(): Promise<void> {
    const dirs = [
      this.getCloudflaredConfigDir(),
      this.getDataDir(),
      this.getLogsDir(),
      this.getBackupDir(),
      this.getCloudflaredTunnelDir(),
    ];

    for (const dir of dirs) {
      await fs.mkdir(dir, { recursive: true });
    }
  }
}

export class Logger {
  static formatTimestamp(): string {
    return new Date().toISOString();
  }

  static log(type: string, message: string, context?: any): void {
    const timestamp = this.formatTimestamp();
    console.log(`[${timestamp}] [${type.toUpperCase()}] ${message}`, context || '');
  }

  static info(message: string, context?: any): void {
    this.log('INFO', message, context);
  }

  static error(message: string, error?: any): void {
    this.log('ERROR', message, error);
  }

  static warn(message: string, context?: any): void {
    this.log('WARN', message, context);
  }

  static success(message: string, context?: any): void {
    this.log('SUCCESS', message, context);
  }

  static debug(message: string, context?: any): void {
    if (process.env.DEBUG) {
      this.log('DEBUG', message, context);
    }
  }
}

export class Validator {
  static isValidDomain(domain: string): boolean {
    const domainRegex = /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;
    return domainRegex.test(domain);
  }

  static isValidPort(port: number): boolean {
    return port > 0 && port < 65536;
  }

  static isValidTunnelName(name: string): boolean {
    return /^[a-z0-9-]+$/.test(name) && name.length > 0 && name.length <= 63;
  }

  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

export const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const retry = async (
  fn: () => Promise<any>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<any> => {
  let lastError;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < maxRetries - 1) {
        await sleep(delayMs);
      }
    }
  }

  throw lastError;
};

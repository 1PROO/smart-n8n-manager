// /src/database/Database.ts

import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import os from 'os';
import { Tunnel, N8nConfig, LogEntry, Domain, AppSettings } from '../types';

export class Database {
  private db: any;
  private dbPath: string;

  constructor(dbPath?: string) {
    this.dbPath = dbPath || path.join(os.homedir(), '.smart-n8n-manager', 'database.db');
  }

  async initialize(): Promise<void> {
    this.db = await open({
      filename: this.dbPath,
      driver: sqlite3.Database,
    });

    await this.db.exec('PRAGMA foreign_keys = ON');
    await this.createTables();
  }

  private async createTables(): Promise<void> {
    const tables = [
      `CREATE TABLE IF NOT EXISTS tunnels (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        domain TEXT NOT NULL,
        tunnel_id TEXT NOT NULL UNIQUE,
        status TEXT DEFAULT 'stopped',
        port INTEGER DEFAULT 5678,
        config TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS domains (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        domain TEXT UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS n8n_configs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tunnel_id INTEGER,
        config TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(tunnel_id) REFERENCES tunnels(id)
      )`,

      `CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        message TEXT NOT NULL,
        source TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
    ];

    for (const table of tables) {
      await this.db.exec(table);
    }
  }

  // Tunnel operations
  async addTunnel(tunnel: Omit<Tunnel, 'id' | 'createdAt' | 'updatedAt'>): Promise<Tunnel> {
    const result = await this.db.run(
      `INSERT INTO tunnels (name, domain, tunnel_id, status, port, config)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [tunnel.name, tunnel.domain, tunnel.tunnelId, tunnel.status, tunnel.port, JSON.stringify(tunnel.config)]
    );

    const newTunnel = await this.db.get(
      'SELECT * FROM tunnels WHERE id = ?',
      result.lastID
    );

    return this.formatTunnel(newTunnel);
  }

  async getTunnel(id: number): Promise<Tunnel | null> {
    const tunnel = await this.db.get('SELECT * FROM tunnels WHERE id = ?', id);
    return tunnel ? this.formatTunnel(tunnel) : null;
  }

  async getTunnelByName(name: string): Promise<Tunnel | null> {
    const tunnel = await this.db.get('SELECT * FROM tunnels WHERE name = ?', name);
    return tunnel ? this.formatTunnel(tunnel) : null;
  }

  async getAllTunnels(): Promise<Tunnel[]> {
    const tunnels = await this.db.all('SELECT * FROM tunnels ORDER BY created_at DESC');
    return tunnels.map(this.formatTunnel);
  }

  async updateTunnel(id: number, updates: Partial<Tunnel>): Promise<Tunnel> {
    const fields = [];
    const values = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.domain !== undefined) {
      fields.push('domain = ?');
      values.push(updates.domain);
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }
    if (updates.port !== undefined) {
      fields.push('port = ?');
      values.push(updates.port);
    }
    if (updates.config !== undefined) {
      fields.push('config = ?');
      values.push(JSON.stringify(updates.config));
    }

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    if (fields.length > 1) {
      await this.db.run(
        `UPDATE tunnels SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
    }

    return this.getTunnel(id) as Promise<Tunnel>;
  }

  async deleteTunnel(id: number): Promise<void> {
    await this.db.run('DELETE FROM tunnels WHERE id = ?', id);
  }

  // Log operations
  async addLog(log: Omit<LogEntry, 'id'>): Promise<LogEntry> {
    const result = await this.db.run(
      `INSERT INTO logs (type, message, source, timestamp)
       VALUES (?, ?, ?, ?)`,
      [log.type, log.message, log.source, log.timestamp]
    );

    return {
      id: result.lastID,
      ...log,
    };
  }

  async getLogs(limit: number = 100, offset: number = 0): Promise<LogEntry[]> {
    return this.db.all(
      'SELECT * FROM logs ORDER BY timestamp DESC LIMIT ? OFFSET ?',
      limit,
      offset
    );
  }

  async getLogsByType(type: string, limit: number = 100): Promise<LogEntry[]> {
    return this.db.all(
      'SELECT * FROM logs WHERE type = ? ORDER BY timestamp DESC LIMIT ?',
      type,
      limit
    );
  }

  async clearLogs(): Promise<void> {
    await this.db.run('DELETE FROM logs');
  }

  // Settings operations
  async setSetting(key: string, value: any): Promise<void> {
    const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
    await this.db.run(
      'INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
      [key, stringValue]
    );
  }

  async getSetting(key: string, defaultValue?: any): Promise<any> {
    const result = await this.db.get('SELECT value FROM settings WHERE key = ?', key);
    if (!result) return defaultValue;

    try {
      return JSON.parse(result.value);
    } catch {
      return result.value;
    }
  }

  async getAllSettings(): Promise<Record<string, any>> {
    const settings = await this.db.all('SELECT key, value FROM settings');
    const result: Record<string, any> = {};

    for (const setting of settings) {
      try {
        result[setting.key] = JSON.parse(setting.value);
      } catch {
        result[setting.key] = setting.value;
      }
    }

    return result;
  }

  async deleteSetting(key: string): Promise<void> {
    await this.db.run('DELETE FROM settings WHERE key = ?', key);
  }

  // Domain operations
  async addDomain(domain: string): Promise<Domain> {
    const result = await this.db.run(
      'INSERT OR IGNORE INTO domains (domain) VALUES (?)',
      domain
    );

    const newDomain = await this.db.get(
      'SELECT * FROM domains WHERE domain = ?',
      domain
    );

    return newDomain;
  }

  async getAllDomains(): Promise<Domain[]> {
    return this.db.all('SELECT * FROM domains ORDER BY created_at DESC');
  }

  async deleteDomain(id: number): Promise<void> {
    await this.db.run('DELETE FROM domains WHERE id = ?', id);
  }

  // Helper methods
  private formatTunnel(row: any): Tunnel {
    return {
      id: row.id,
      name: row.name,
      domain: row.domain,
      tunnelId: row.tunnel_id,
      status: row.status,
      port: row.port,
      config: row.config ? JSON.parse(row.config) : undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async close(): Promise<void> {
    if (this.db) {
      await this.db.close();
    }
  }
}

export default Database;

// /src/types/index.ts

export interface Tunnel {
  id: number;
  name: string;
  domain: string;
  tunnelId: string;
  status: 'running' | 'stopped' | 'error';
  port: number;
  config?: TunnelConfig;
  createdAt: string;
  updatedAt: string;
}

export interface TunnelConfig {
  hostname: string;
  service: string;
  protocol?: string;
}

export interface N8nConfig {
  N8N_HOST: string;
  N8N_PORT: number;
  N8N_PROTOCOL: 'http' | 'https';
  WEBHOOK_URL?: string;
  N8N_EDITOR_BASE_URL?: string;
  DB_TYPE: 'sqlite' | 'mysql' | 'postgres';
  DB_SQLITE_VACUUM_ON_STARTUP?: boolean;
  DB_SQLITE_POOL_SIZE?: number;
  N8N_RUNNERS_ENABLED?: boolean;
  N8N_BLOCK_ENV_ACCESS_IN_NODE?: boolean;
  N8N_GIT_NODE_DISABLE_BARE_REPOS?: boolean;
  N8N_SECURE_COOKIE?: boolean;
  [key: string]: any;
}

export interface N8nStatus {
  running: boolean;
  pid?: number;
  uptime?: number;
  version?: string;
  port?: number;
}

export interface TunnelInfo {
  id: string;
  name: string;
  domain?: string;
  status: 'connected' | 'disconnected';
  connections: number;
  bytesIn: number;
  bytesOut: number;
}

export interface AppSettings {
  cloudflaredPath: string;
  n8nPath: string;
  dbPath: string;
  logsPath: string;
  autoStart: boolean;
  autoBackup: boolean;
  backupInterval: number;
  theme: 'dark' | 'light';
  language: 'en' | 'ar';
  [key: string]: any;
}

export interface AppState {
  isAuthenticated: boolean;
  n8nRunning: boolean;
  tunnels: Tunnel[];
  currentTunnel?: Tunnel;
  n8nConfig: N8nConfig;
  settings: AppSettings;
  logs: LogEntry[];
}

export interface LogEntry {
  id: number;
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
  timestamp: string;
  source?: string;
}

export interface Domain {
  id: number;
  domain: string;
  createdAt: string;
}

export interface BackupData {
  timestamp: string;
  databases: any;
  configs: any;
  settings: any;
  tunnels: Tunnel[];
}

export interface ProcessEvent {
  type: 'stdout' | 'stderr' | 'exit' | 'error';
  data: string;
  timestamp: string;
}

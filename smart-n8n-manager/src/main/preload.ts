// /src/main/preload.ts

import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // Cloudflare API
  cloudflare: {
    checkAuth: () => ipcRenderer.invoke('cloudflare:check-auth'),
    authenticate: () => ipcRenderer.invoke('cloudflare:authenticate'),
    createTunnel: (data: any) => ipcRenderer.invoke('cloudflare:create-tunnel', data),
    listTunnels: () => ipcRenderer.invoke('cloudflare:list-tunnels'),
    startTunnel: (name: string) => ipcRenderer.invoke('cloudflare:start-tunnel', name),
    stopTunnel: (name: string) => ipcRenderer.invoke('cloudflare:stop-tunnel', name),
    deleteTunnel: (name: string) => ipcRenderer.invoke('cloudflare:delete-tunnel', name),
    getTunnelInfo: (name: string) => ipcRenderer.invoke('cloudflare:get-tunnel-info', name),
  },

  // N8n API
  n8n: {
    start: () => ipcRenderer.invoke('n8n:start'),
    stop: () => ipcRenderer.invoke('n8n:stop'),
    restart: () => ipcRenderer.invoke('n8n:restart'),
    getStatus: () => ipcRenderer.invoke('n8n:status'),
    getLogs: (limit: number) => ipcRenderer.invoke('n8n:get-logs', limit),
    setConfig: (config: any) => ipcRenderer.invoke('n8n:set-config', config),
    getConfig: () => ipcRenderer.invoke('n8n:get-config'),
    onProcessEvent: (callback: any) => ipcRenderer.on('n8n:process-event', (_, data) => callback(data)),
    onStarted: (callback: any) => ipcRenderer.on('n8n:started', callback),
    onStopped: (callback: any) => ipcRenderer.on('n8n:stopped', callback),
    onError: (callback: any) => ipcRenderer.on('n8n:error', (_, error) => callback(error)),
  },

  // Database API
  db: {
    addLog: (log: any) => ipcRenderer.invoke('db:add-log', log),
    getLogs: (limit: number, offset: number) => ipcRenderer.invoke('db:get-logs', limit, offset),
    getLogsByType: (type: string, limit: number) => ipcRenderer.invoke('db:get-logs-by-type', type, limit),
    clearLogs: () => ipcRenderer.invoke('db:clear-logs'),
  },

  // Config API
  config: {
    generateBat: (tunnelId: number) => ipcRenderer.invoke('config:generate-bat', tunnelId),
    generateScript: (tunnelId: number) => ipcRenderer.invoke('config:generate-script', tunnelId),
    downloadScript: (data: any) => ipcRenderer.invoke('config:download-script', data),
  },

  // Settings API
  settings: {
    getAll: () => ipcRenderer.invoke('settings:get-all'),
    set: (data: any) => ipcRenderer.invoke('settings:set', data),
    get: (data: any) => ipcRenderer.invoke('settings:get', data),
  },

  // Utils
  utils: {
    openUrl: (url: string) => ipcRenderer.invoke('utils:open-url', url),
  },
});

export type ElectronAPI = typeof window.electronAPI;

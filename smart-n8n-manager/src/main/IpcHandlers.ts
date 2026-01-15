// /src/main/IpcHandlers.ts

import { ipcMain, dialog, BrowserWindow } from 'electron';
import { Database } from '../database/Database';
import { CloudflareService } from '../services/CloudflareService';
import { N8nService } from '../services/N8nService';
import { ConfigService } from '../services/ConfigService';
import { FileManager } from '../utils/helpers';

export const setupIpcHandlers = (
  db: Database,
  cloudflareService: CloudflareService,
  n8nService: N8nService,
  mainWindow: BrowserWindow | null
) => {
  // ==================== Cloudflare Handlers ====================

  ipcMain.handle('cloudflare:check-auth', async () => {
    try {
      return await cloudflareService.checkAuthentication();
    } catch (error) {
      console.error('Error checking auth', error);
      throw error;
    }
  });

  ipcMain.handle('cloudflare:authenticate', async () => {
    try {
      await cloudflareService.authenticate();
      return true;
    } catch (error) {
      console.error('Error authenticating', error);
      throw error;
    }
  });

  ipcMain.handle('cloudflare:create-tunnel', async (event, { name, domain, port }) => {
    try {
      return await cloudflareService.createTunnel(name, domain, port);
    } catch (error) {
      console.error('Error creating tunnel', error);
      throw error;
    }
  });

  ipcMain.handle('cloudflare:list-tunnels', async () => {
    try {
      return await cloudflareService.listTunnels();
    } catch (error) {
      console.error('Error listing tunnels', error);
      throw error;
    }
  });

  ipcMain.handle('cloudflare:start-tunnel', async (event, tunnelName) => {
    try {
      await cloudflareService.startTunnel(tunnelName);
      return true;
    } catch (error) {
      console.error('Error starting tunnel', error);
      throw error;
    }
  });

  ipcMain.handle('cloudflare:stop-tunnel', async (event, tunnelName) => {
    try {
      await cloudflareService.stopTunnel(tunnelName);
      return true;
    } catch (error) {
      console.error('Error stopping tunnel', error);
      throw error;
    }
  });

  ipcMain.handle('cloudflare:delete-tunnel', async (event, tunnelName) => {
    try {
      await cloudflareService.deleteTunnel(tunnelName);
      return true;
    } catch (error) {
      console.error('Error deleting tunnel', error);
      throw error;
    }
  });

  ipcMain.handle('cloudflare:get-tunnel-info', async (event, tunnelName) => {
    try {
      return await cloudflareService.getTunnelInfo(tunnelName);
    } catch (error) {
      console.error('Error getting tunnel info', error);
      throw error;
    }
  });

  // ==================== N8n Handlers ====================

  ipcMain.handle('n8n:start', async () => {
    try {
      await n8nService.start();
      return true;
    } catch (error) {
      console.error('Error starting n8n', error);
      throw error;
    }
  });

  ipcMain.handle('n8n:stop', async () => {
    try {
      await n8nService.stop();
      return true;
    } catch (error) {
      console.error('Error stopping n8n', error);
      throw error;
    }
  });

  ipcMain.handle('n8n:restart', async () => {
    try {
      await n8nService.restart();
      return true;
    } catch (error) {
      console.error('Error restarting n8n', error);
      throw error;
    }
  });

  ipcMain.handle('n8n:status', async () => {
    try {
      return await n8nService.getStatus();
    } catch (error) {
      console.error('Error getting n8n status', error);
      throw error;
    }
  });

  ipcMain.handle('n8n:get-logs', async (event, limit) => {
    try {
      return await n8nService.getLogs(limit || 100);
    } catch (error) {
      console.error('Error getting n8n logs', error);
      throw error;
    }
  });

  ipcMain.handle('n8n:set-config', async (event, config) => {
    try {
      n8nService.setConfig(config);
      await db.setSetting('n8n_config', config);
      return true;
    } catch (error) {
      console.error('Error setting n8n config', error);
      throw error;
    }
  });

  ipcMain.handle('n8n:get-config', async () => {
    try {
      return n8nService.getConfig();
    } catch (error) {
      console.error('Error getting n8n config', error);
      throw error;
    }
  });

  // ==================== Database Handlers ====================

  ipcMain.handle('db:add-log', async (event, log) => {
    try {
      return await db.addLog(log);
    } catch (error) {
      console.error('Error adding log', error);
      throw error;
    }
  });

  ipcMain.handle('db:get-logs', async (event, limit, offset) => {
    try {
      return await db.getLogs(limit || 100, offset || 0);
    } catch (error) {
      console.error('Error getting logs', error);
      throw error;
    }
  });

  ipcMain.handle('db:get-logs-by-type', async (event, type, limit) => {
    try {
      return await db.getLogsByType(type, limit || 100);
    } catch (error) {
      console.error('Error getting logs by type', error);
      throw error;
    }
  });

  ipcMain.handle('db:clear-logs', async () => {
    try {
      await db.clearLogs();
      return true;
    } catch (error) {
      console.error('Error clearing logs', error);
      throw error;
    }
  });

  // ==================== Config Handlers ====================

  ipcMain.handle('config:generate-bat', async (event, tunnelId) => {
    try {
      const tunnel = await db.getTunnel(tunnelId);
      if (!tunnel) throw new Error('Tunnel not found');
      return ConfigService.generateBatFile(tunnel, n8nService.getConfig());
    } catch (error) {
      console.error('Error generating bat', error);
      throw error;
    }
  });

  ipcMain.handle('config:generate-script', async (event, tunnelId) => {
    try {
      const tunnel = await db.getTunnel(tunnelId);
      if (!tunnel) throw new Error('Tunnel not found');
      return ConfigService.generateShellScript(tunnel, n8nService.getConfig());
    } catch (error) {
      console.error('Error generating script', error);
      throw error;
    }
  });

  ipcMain.handle('config:download-script', async (event, { tunnelId, platform }) => {
    try {
      const tunnel = await db.getTunnel(tunnelId);
      if (!tunnel) throw new Error('Tunnel not found');

      let content: string;
      let filename: string;

      if (platform === 'windows') {
        content = ConfigService.generateBatFile(tunnel, n8nService.getConfig());
        filename = `${tunnel.name}-start.bat`;
      } else {
        content = ConfigService.generateShellScript(tunnel, n8nService.getConfig());
        filename = `${tunnel.name}-start.sh`;
      }

      const result = await dialog.showSaveDialog(mainWindow!, {
        defaultPath: filename,
        filters: [{ name: 'Scripts', extensions: platform === 'windows' ? ['bat'] : ['sh'] }],
      });

      if (!result.canceled && result.filePath) {
        await FileManager.writeFile(result.filePath, content);
        return { success: true, path: result.filePath };
      }

      return { success: false };
    } catch (error) {
      console.error('Error downloading script', error);
      throw error;
    }
  });

  // ==================== Settings Handlers ====================

  ipcMain.handle('settings:get-all', async () => {
    try {
      return await db.getAllSettings();
    } catch (error) {
      console.error('Error getting all settings', error);
      throw error;
    }
  });

  ipcMain.handle('settings:set', async (event, { key, value }) => {
    try {
      await db.setSetting(key, value);
      return true;
    } catch (error) {
      console.error('Error setting settings', error);
      throw error;
    }
  });

  ipcMain.handle('settings:get', async (event, { key, defaultValue }) => {
    try {
      return await db.getSetting(key, defaultValue);
    } catch (error) {
      console.error('Error getting setting', error);
      return defaultValue;
    }
  });

  // ==================== Utils ====================

  ipcMain.handle('utils:open-url', async (event, url) => {
    try {
      require('electron').shell.openExternal(url);
      return true;
    } catch (error) {
      console.error('Error opening URL', error);
      throw error;
    }
  });
};

// /src/main/index.ts

import { app, BrowserWindow, Menu, Notification, dialog } from 'electron';
import isDev from 'electron-is-dev';
import path from 'path';
import { Database } from '../database/Database';
import { CloudflareService } from '../services/CloudflareService';
import { N8nService } from '../services/N8nService';
import { ConfigService } from '../services/ConfigService';
import { FileManager, Logger } from '../utils/helpers';
import { setupIpcHandlers } from './IpcHandlers';

let mainWindow: BrowserWindow | null = null;
let db: Database;
let cloudflareService: CloudflareService;
let n8nService: N8nService;

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.ts'),
      contextIsolation: true,
      enableRemoteModule: false,
      nodeIntegration: false,
    },
  });

  const startUrl = isDev ? 'http://localhost:3000' : `file://${path.join(__dirname, '../renderer/build/index.html')}`;

  mainWindow.loadURL(startUrl);

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.on('close', (event) => {
    n8nService?.cleanup();
    cloudflareService?.cleanup();
  });
};

app.on('ready', async () => {
  try {
    // Initialize database
    db = new Database();
    await db.initialize();

    // Initialize default config
    const defaultConfig = ConfigService.getDefaultN8nConfig();
    const savedConfig = await db.getSetting('n8n_config', defaultConfig);

    // Initialize services
    cloudflareService = new CloudflareService(db);
    n8nService = new N8nService(db, savedConfig);

    // Ensure directories exist
    await FileManager.ensureDirectories();

    createWindow();

    // Setup IPC handlers
    setupIpcHandlers(db, cloudflareService, n8nService, mainWindow);

    // Setup n8n event listeners
    setupN8nEventListeners();
  } catch (error) {
    Logger.error('Error initializing app', error);
    dialog.showErrorBox('Initialization Error', String(error));
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Setup n8n event listeners
const setupN8nEventListeners = () => {
  n8nService.on('process-event', (event) => {
    mainWindow?.webContents.send('n8n:process-event', event);
  });

  n8nService.on('started', () => {
    mainWindow?.webContents.send('n8n:started');
    showNotification('n8n Started', 'n8n has started successfully');
  });

  n8nService.on('stopped', () => {
    mainWindow?.webContents.send('n8n:stopped');
    showNotification('n8n Stopped', 'n8n has stopped');
  });

  n8nService.on('error', (error) => {
    mainWindow?.webContents.send('n8n:error', String(error));
    showNotification('n8n Error', String(error));
  });
};

const showNotification = (title: string, body: string) => {
  new Notification({
    title,
    body,
    icon: path.join(__dirname, '../../public/icon.png'),
  }).show();
};

// Handle any uncaught exceptions
process.on('uncaughtException', (error) => {
  Logger.error('Uncaught Exception', error);
  dialog.showErrorBox('Error', String(error));
});

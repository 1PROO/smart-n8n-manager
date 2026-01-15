// /src/renderer/App.tsx

import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { TunnelsPage } from './components/TunnelsPage';
import { SettingsPage } from './components/SettingsPage';
import { LogsPage } from './components/LogsPage';
import { Tunnel, N8nConfig, N8nStatus } from '../types';

type PageType = 'dashboard' | 'tunnels' | 'settings' | 'logs';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [tunnels, setTunnels] = useState<Tunnel[]>([]);
  const [n8nStatus, setN8nStatus] = useState<N8nStatus | null>(null);
  const [n8nConfig, setN8nConfig] = useState<N8nConfig | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeApp();
    setupEventListeners();
  }, []);

  const initializeApp = async () => {
    try {
      // Check authentication
      const isAuth = await window.electronAPI.cloudflare.checkAuth();
      setIsAuthenticated(isAuth);

      // Load tunnels
      const tunnels = await window.electronAPI.cloudflare.listTunnels();
      setTunnels(tunnels);

      // Load n8n config
      const config = await window.electronAPI.n8n.getConfig();
      setN8nConfig(config);

      // Get n8n status
      const status = await window.electronAPI.n8n.getStatus();
      setN8nStatus(status);

      setLoading(false);
    } catch (error) {
      console.error('Error initializing app', error);
      setLoading(false);
    }
  };

  const setupEventListeners = () => {
    window.electronAPI.n8n.onStarted(() => {
      setN8nStatus((prev) => (prev ? { ...prev, running: true } : null));
    });

    window.electronAPI.n8n.onStopped(() => {
      setN8nStatus((prev) => (prev ? { ...prev, running: false } : null));
    });

    window.electronAPI.n8n.onError((error: string) => {
      console.error('n8n error', error);
    });
  };

  const handleAuthenticate = async () => {
    try {
      await window.electronAPI.cloudflare.authenticate();
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Authentication failed', error);
    }
  };

  const handleCreateTunnel = async (name: string, domain: string, port: number) => {
    try {
      const newTunnel = await window.electronAPI.cloudflare.createTunnel({
        name,
        domain,
        port,
      });
      setTunnels([...tunnels, newTunnel]);
    } catch (error) {
      console.error('Error creating tunnel', error);
    }
  };

  const handleStartTunnel = async (tunnelName: string) => {
    try {
      await window.electronAPI.cloudflare.startTunnel(tunnelName);
      const updatedTunnels = await window.electronAPI.cloudflare.listTunnels();
      setTunnels(updatedTunnels);
    } catch (error) {
      console.error('Error starting tunnel', error);
    }
  };

  const handleStopTunnel = async (tunnelName: string) => {
    try {
      await window.electronAPI.cloudflare.stopTunnel(tunnelName);
      const updatedTunnels = await window.electronAPI.cloudflare.listTunnels();
      setTunnels(updatedTunnels);
    } catch (error) {
      console.error('Error stopping tunnel', error);
    }
  };

  const handleDeleteTunnel = async (tunnelName: string) => {
    try {
      await window.electronAPI.cloudflare.deleteTunnel(tunnelName);
      setTunnels(tunnels.filter((t) => t.name !== tunnelName));
    } catch (error) {
      console.error('Error deleting tunnel', error);
    }
  };

  const handleN8nStart = async () => {
    try {
      await window.electronAPI.n8n.start();
    } catch (error) {
      console.error('Error starting n8n', error);
    }
  };

  const handleN8nStop = async () => {
    try {
      await window.electronAPI.n8n.stop();
    } catch (error) {
      console.error('Error stopping n8n', error);
    }
  };

  const handleUpdateN8nConfig = async (config: N8nConfig) => {
    try {
      await window.electronAPI.n8n.setConfig(config);
      setN8nConfig(config);
    } catch (error) {
      console.error('Error updating config', error);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-white text-center">
          <div className="mb-4 text-2xl">جاري التحميل...</div>
          <div className="animate-spin w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />

      <main className="flex-1 overflow-auto">
        {currentPage === 'dashboard' && (
          <Dashboard
            isAuthenticated={isAuthenticated}
            tunnels={tunnels}
            n8nStatus={n8nStatus}
            n8nConfig={n8nConfig}
            onAuthenticate={handleAuthenticate}
            onN8nStart={handleN8nStart}
            onN8nStop={handleN8nStop}
          />
        )}
        {currentPage === 'tunnels' && (
          <TunnelsPage
            tunnels={tunnels}
            onCreateTunnel={handleCreateTunnel}
            onStartTunnel={handleStartTunnel}
            onStopTunnel={handleStopTunnel}
            onDeleteTunnel={handleDeleteTunnel}
          />
        )}
        {currentPage === 'settings' && (
          <SettingsPage n8nConfig={n8nConfig} onUpdateConfig={handleUpdateN8nConfig} />
        )}
        {currentPage === 'logs' && <LogsPage />}
      </main>
    </div>
  );
}

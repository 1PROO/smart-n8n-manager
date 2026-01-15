// /src/renderer/components/Dashboard.tsx

import React, { useEffect, useState } from 'react';
import { Cloud, Play, Square, AlertCircle, CheckCircle } from 'lucide-react';
import { N8nStatus, N8nConfig, Tunnel } from '../../types';

interface DashboardProps {
  isAuthenticated: boolean;
  tunnels: Tunnel[];
  n8nStatus: N8nStatus | null;
  n8nConfig: N8nConfig | null;
  onAuthenticate: () => void;
  onN8nStart: () => void;
  onN8nStop: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  isAuthenticated,
  tunnels,
  n8nStatus,
  n8nConfig,
  onAuthenticate,
  onN8nStart,
  onN8nStop,
}) => {
  const [refreshing, setRefreshing] = useState(false);

  const handleQuickStart = async () => {
    setRefreshing(true);
    try {
      if (!isAuthenticated) {
        await onAuthenticate();
      }

      if (n8nStatus && !n8nStatus.running) {
        await onN8nStart();
      }
    } catch (error) {
      console.error('Quick start failed', error);
    } finally {
      setRefreshing(false);
    }
  };

  const runningTunnels = tunnels.filter((t) => t.status === 'running').length;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">لوحة التحكم</h1>
        <p className="text-gray-400">مرحباً بك في مدير n8n الذكي</p>
      </div>

      {/* Quick Start Button */}
      <div className="mb-8">
        <button
          onClick={handleQuickStart}
          disabled={refreshing}
          className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 rounded-lg font-bold text-lg transition-all duration-200 transform hover:scale-105"
        >
          {refreshing ? 'جاري التشغيل...' : '⚡ تشغيل سريع'}
        </button>
      </div>

      {/* Status Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Cloudflare Status Card */}
        <div className="bg-white bg-opacity-5 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-6 hover:bg-opacity-10 transition-all duration-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Cloudflare</h2>
            {isAuthenticated ? (
              <CheckCircle className="text-green-400" size={24} />
            ) : (
              <AlertCircle className="text-red-400" size={24} />
            )}
          </div>

          <p className="text-gray-300 mb-4">
            {isAuthenticated ? 'متصل وجاهز' : 'لم تقم بتسجيل الدخول'}
          </p>

          {!isAuthenticated && (
            <button
              onClick={onAuthenticate}
              className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg font-semibold transition-all duration-200"
            >
              تسجيل الدخول
            </button>
          )}
        </div>

        {/* N8n Status Card */}
        <div className="bg-white bg-opacity-5 backdrop-blur-xl border border-blue-500 border-opacity-20 rounded-xl p-6 hover:bg-opacity-10 transition-all duration-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">n8n</h2>
            {n8nStatus?.running ? (
              <CheckCircle className="text-green-400" size={24} />
            ) : (
              <AlertCircle className="text-yellow-400" size={24} />
            )}
          </div>

          <p className="text-gray-300 mb-4">
            {n8nStatus?.running ? `الحالة: تشغيل على البوابة ${n8nStatus.port}` : 'الحالة: متوقف'}
          </p>

          <div className="flex gap-2">
            {n8nStatus?.running ? (
              <button
                onClick={onN8nStop}
                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all duration-200"
              >
                <Square size={16} /> إيقاف
              </button>
            ) : (
              <button
                onClick={onN8nStart}
                className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all duration-200"
              >
                <Play size={16} /> تشغيل
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-500 to-pink-500 bg-opacity-10 backdrop-blur-xl border border-purple-500 border-opacity-30 rounded-xl p-6">
          <p className="text-gray-300 text-sm mb-2">عدد Tunnels</p>
          <p className="text-3xl font-bold">{tunnels.length}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-emerald-500 bg-opacity-10 backdrop-blur-xl border border-green-500 border-opacity-30 rounded-xl p-6">
          <p className="text-gray-300 text-sm mb-2">Tunnels النشطة</p>
          <p className="text-3xl font-bold">{runningTunnels}</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 bg-opacity-10 backdrop-blur-xl border border-blue-500 border-opacity-30 rounded-xl p-6">
          <p className="text-gray-300 text-sm mb-2">الدومينات</p>
          <p className="text-3xl font-bold">{tunnels.filter((t) => t.domain).length}</p>
        </div>
      </div>

      {/* Recent Tunnels */}
      {tunnels.length > 0 && (
        <div className="bg-white bg-opacity-5 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-6">
          <h3 className="text-xl font-bold mb-4">آخر Tunnels</h3>
          <div className="space-y-2">
            {tunnels.slice(0, 5).map((tunnel) => (
              <div
                key={tunnel.id}
                className="flex items-center justify-between p-3 bg-white bg-opacity-5 rounded-lg"
              >
                <div>
                  <p className="font-semibold">{tunnel.name}</p>
                  <p className="text-sm text-gray-400">{tunnel.domain}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    tunnel.status === 'running'
                      ? 'bg-green-500 bg-opacity-20 text-green-300'
                      : 'bg-gray-500 bg-opacity-20 text-gray-300'
                  }`}
                >
                  {tunnel.status === 'running' ? 'نشط' : 'متوقف'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

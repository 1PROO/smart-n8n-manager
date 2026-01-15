// /src/renderer/components/TunnelsPage.tsx

import React, { useState } from 'react';
import { Plus, Play, Square, Trash2, Download } from 'lucide-react';
import { Tunnel } from '../../types';

interface TunnelsPageProps {
  tunnels: Tunnel[];
  onCreateTunnel: (name: string, domain: string, port: number) => void;
  onStartTunnel: (tunnelName: string) => void;
  onStopTunnel: (tunnelName: string) => void;
  onDeleteTunnel: (tunnelName: string) => void;
}

export const TunnelsPage: React.FC<TunnelsPageProps> = ({
  tunnels,
  onCreateTunnel,
  onStartTunnel,
  onStopTunnel,
  onDeleteTunnel,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    domain: '',
    port: 5678,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onCreateTunnel(formData.name, formData.domain, formData.port);
      setFormData({ name: '', domain: '', port: 5678 });
      setShowForm(false);
    } catch (error) {
      console.error('Error creating tunnel', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadScript = async (tunnel: Tunnel) => {
    try {
      const platform = process.platform === 'win32' ? 'windows' : 'linux';
      await window.electronAPI.config.downloadScript({
        tunnelId: tunnel.id,
        platform,
      });
    } catch (error) {
      console.error('Error downloading script', error);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Tunnels</h1>
          <p className="text-gray-400">إدارة اتصالات Cloudflare الخاصة بك</p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg font-semibold flex items-center gap-2 transition-all duration-200"
        >
          <Plus size={20} /> إضافة Tunnel
        </button>
      </div>

      {/* Create Tunnel Form */}
      {showForm && (
        <div className="bg-white bg-opacity-5 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6">Tunnel جديد</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">اسم Tunnel</label>
              <input
                type="text"
                placeholder="my-tunnel"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-500 border-opacity-30 rounded-lg placeholder-gray-500 focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">الدومين</label>
              <input
                type="text"
                placeholder="example.com"
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-500 border-opacity-30 rounded-lg placeholder-gray-500 focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">البوابة</label>
              <input
                type="number"
                value={formData.port}
                onChange={(e) => setFormData({ ...formData, port: parseInt(e.target.value) })}
                className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-500 border-opacity-30 rounded-lg placeholder-gray-500 focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:opacity-50 rounded-lg font-semibold transition-all duration-200"
              >
                {loading ? 'جاري الإضافة...' : 'إضافة'}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-semibold transition-all duration-200"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tunnels List */}
      {tunnels.length === 0 ? (
        <div className="bg-white bg-opacity-5 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-12 text-center">
          <p className="text-gray-400 text-lg">لا توجد Tunnels حتى الآن</p>
          <p className="text-gray-500">انقر على "إضافة Tunnel" لإنشاء واحد جديد</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tunnels.map((tunnel) => (
            <div
              key={tunnel.id}
              className="bg-white bg-opacity-5 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-6 hover:bg-opacity-10 transition-all duration-200"
            >
              <div className="flex items-center justify-between gap-6">
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2">{tunnel.name}</h3>
                  <p className="text-gray-400 text-sm mb-2">{tunnel.domain}</p>
                  <p className="text-gray-500 text-xs">
                    البوابة: {tunnel.port} | ID: {tunnel.tunnelId}
                  </p>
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

                <div className="flex gap-2">
                  {tunnel.status === 'running' ? (
                    <button
                      onClick={() => onStopTunnel(tunnel.name)}
                      className="p-2 bg-red-500 hover:bg-red-600 rounded-lg transition-all duration-200"
                      title="إيقاف"
                    >
                      <Square size={18} />
                    </button>
                  ) : (
                    <button
                      onClick={() => onStartTunnel(tunnel.name)}
                      className="p-2 bg-green-500 hover:bg-green-600 rounded-lg transition-all duration-200"
                      title="تشغيل"
                    >
                      <Play size={18} />
                    </button>
                  )}

                  <button
                    onClick={() => handleDownloadScript(tunnel)}
                    className="p-2 bg-blue-500 hover:bg-blue-600 rounded-lg transition-all duration-200"
                    title="تحميل Script"
                  >
                    <Download size={18} />
                  </button>

                  <button
                    onClick={() => onDeleteTunnel(tunnel.name)}
                    className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-all duration-200"
                    title="حذف"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

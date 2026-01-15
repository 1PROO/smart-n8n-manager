// /src/renderer/components/SettingsPage.tsx

import React, { useState, useEffect } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { N8nConfig } from '../../types';
import { ConfigService } from '../../services/ConfigService';

interface SettingsPageProps {
  n8nConfig: N8nConfig | null;
  onUpdateConfig: (config: N8nConfig) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ n8nConfig: initialConfig, onUpdateConfig }) => {
  const [config, setConfig] = useState<N8nConfig>(
    initialConfig || ConfigService.getDefaultN8nConfig()
  );
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = (key: keyof N8nConfig, value: any) => {
    setConfig({
      ...config,
      [key]: value,
    });
    setSaved(false);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await onUpdateConfig(config);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving config', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setConfig(initialConfig || ConfigService.getDefaultN8nConfig());
    setSaved(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">الإعدادات</h1>
        <p className="text-gray-400">إعدادات n8n والتطبيق</p>
      </div>

      {/* Success Message */}
      {saved && (
        <div className="mb-6 p-4 bg-green-500 bg-opacity-20 border border-green-500 border-opacity-50 rounded-lg text-green-300">
          تم حفظ الإعدادات بنجاح ✓
        </div>
      )}

      {/* Settings Form */}
      <div className="bg-white bg-opacity-5 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-8 space-y-6">
        {/* Host */}
        <div>
          <label className="block text-sm font-semibold mb-2">N8N Host</label>
          <input
            type="text"
            value={config.N8N_HOST}
            onChange={(e) => handleChange('N8N_HOST', e.target.value)}
            className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-500 border-opacity-30 rounded-lg placeholder-gray-500 focus:outline-none focus:border-purple-500"
          />
          <p className="text-xs text-gray-500 mt-1">عنوان IP أو hostname التي سيستمع عليها n8n</p>
        </div>

        {/* Port */}
        <div>
          <label className="block text-sm font-semibold mb-2">N8N Port</label>
          <input
            type="number"
            value={config.N8N_PORT}
            onChange={(e) => handleChange('N8N_PORT', parseInt(e.target.value))}
            min="1"
            max="65535"
            className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-500 border-opacity-30 rounded-lg placeholder-gray-500 focus:outline-none focus:border-purple-500"
          />
          <p className="text-xs text-gray-500 mt-1">البوابة التي سيعمل عليها n8n</p>
        </div>

        {/* Protocol */}
        <div>
          <label className="block text-sm font-semibold mb-2">N8N Protocol</label>
          <select
            value={config.N8N_PROTOCOL}
            onChange={(e) => handleChange('N8N_PROTOCOL', e.target.value)}
            className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-500 border-opacity-30 rounded-lg focus:outline-none focus:border-purple-500"
          >
            <option value="http">HTTP</option>
            <option value="https">HTTPS</option>
          </select>
        </div>

        {/* Database Type */}
        <div>
          <label className="block text-sm font-semibold mb-2">نوع قاعدة البيانات</label>
          <select
            value={config.DB_TYPE}
            onChange={(e) => handleChange('DB_TYPE', e.target.value as any)}
            className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-500 border-opacity-30 rounded-lg focus:outline-none focus:border-purple-500"
          >
            <option value="sqlite">SQLite</option>
            <option value="mysql">MySQL</option>
            <option value="postgres">PostgreSQL</option>
          </select>
        </div>

        {/* Webhook URL */}
        <div>
          <label className="block text-sm font-semibold mb-2">Webhook URL</label>
          <input
            type="text"
            value={config.WEBHOOK_URL || ''}
            onChange={(e) => handleChange('WEBHOOK_URL', e.target.value)}
            className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-500 border-opacity-30 rounded-lg placeholder-gray-500 focus:outline-none focus:border-purple-500"
          />
          <p className="text-xs text-gray-500 mt-1">رابط الـ webhook الخارجي</p>
        </div>

        {/* Advanced Options */}
        <div className="border-t border-purple-500 border-opacity-20 pt-6">
          <h3 className="text-lg font-bold mb-4">خيارات متقدمة</h3>

          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="vacuum"
                checked={config.DB_SQLITE_VACUUM_ON_STARTUP || false}
                onChange={(e) => handleChange('DB_SQLITE_VACUUM_ON_STARTUP', e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <label htmlFor="vacuum" className="ml-3 text-sm">
                تحسين قاعدة البيانات عند البدء
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="runners"
                checked={config.N8N_RUNNERS_ENABLED || false}
                onChange={(e) => handleChange('N8N_RUNNERS_ENABLED', e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <label htmlFor="runners" className="ml-3 text-sm">
                تفعيل N8N Runners
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="blockenv"
                checked={config.N8N_BLOCK_ENV_ACCESS_IN_NODE || false}
                onChange={(e) => handleChange('N8N_BLOCK_ENV_ACCESS_IN_NODE', e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <label htmlFor="blockenv" className="ml-3 text-sm">
                حظر الوصول إلى متغيرات البيئة في العقد
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="secure"
                checked={config.N8N_SECURE_COOKIE || false}
                onChange={(e) => handleChange('N8N_SECURE_COOKIE', e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <label htmlFor="secure" className="ml-3 text-sm">
                استخدام ملفات تعريف آمنة
              </label>
            </div>
          </div>
        </div>

        {/* Pool Size */}
        <div>
          <label className="block text-sm font-semibold mb-2">حجم Pool قاعدة البيانات</label>
          <input
            type="number"
            value={config.DB_SQLITE_POOL_SIZE || 5}
            onChange={(e) => handleChange('DB_SQLITE_POOL_SIZE', parseInt(e.target.value))}
            min="1"
            max="100"
            className="w-full px-4 py-2 bg-white bg-opacity-10 border border-purple-500 border-opacity-30 rounded-lg placeholder-gray-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-6 border-t border-purple-500 border-opacity-20">
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all duration-200"
          >
            <Save size={20} /> {loading ? 'جاري الحفظ...' : 'حفظ'}
          </button>

          <button
            onClick={handleReset}
            className="flex-1 px-6 py-3 bg-gray-600 hover:bg-gray-700 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all duration-200"
          >
            <RotateCcw size={20} /> إعادة تعيين
          </button>
        </div>
      </div>
    </div>
  );
};

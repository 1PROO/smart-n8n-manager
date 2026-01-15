// /src/renderer/components/LogsPage.tsx

import React, { useState, useEffect } from 'react';
import { Download, Trash2, Filter } from 'lucide-react';
import { LogEntry } from '../../types';

type LogType = 'all' | 'info' | 'warning' | 'error' | 'success';

export const LogsPage: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([]);
  const [selectedType, setSelectedType] = useState<LogType>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
    // Reload logs every 5 seconds
    const interval = setInterval(loadLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterLogs();
  }, [logs, selectedType]);

  const loadLogs = async () => {
    try {
      const allLogs = await window.electronAPI.db.getLogs(200, 0);
      setLogs(allLogs);
      setLoading(false);
    } catch (error) {
      console.error('Error loading logs', error);
      setLoading(false);
    }
  };

  const filterLogs = () => {
    if (selectedType === 'all') {
      setFilteredLogs(logs);
    } else {
      setFilteredLogs(logs.filter((log) => log.type === selectedType));
    }
  };

  const handleClearLogs = async () => {
    if (window.confirm('هل أنت متأكد من حذف جميع السجلات؟')) {
      try {
        await window.electronAPI.db.clearLogs();
        setLogs([]);
        setFilteredLogs([]);
      } catch (error) {
        console.error('Error clearing logs', error);
      }
    }
  };

  const handleExportLogs = () => {
    const content = filteredLogs
      .map((log) => `[${log.timestamp}] [${log.type.toUpperCase()}] ${log.message}`)
      .join('\n');

    const element = document.createElement('a');
    element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`);
    element.setAttribute('download', `n8n-manager-logs-${new Date().toISOString()}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const getLogColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'text-red-400 bg-red-500 bg-opacity-10';
      case 'warning':
        return 'text-yellow-400 bg-yellow-500 bg-opacity-10';
      case 'success':
        return 'text-green-400 bg-green-500 bg-opacity-10';
      case 'info':
        return 'text-blue-400 bg-blue-500 bg-opacity-10';
      default:
        return 'text-gray-400 bg-gray-500 bg-opacity-10';
    }
  };

  const getLogBadgeColor = (type: LogType) => {
    switch (type) {
      case 'error':
        return selectedType === type
          ? 'bg-red-500 text-white'
          : 'bg-red-500 bg-opacity-20 text-red-300 hover:bg-opacity-30';
      case 'warning':
        return selectedType === type
          ? 'bg-yellow-500 text-white'
          : 'bg-yellow-500 bg-opacity-20 text-yellow-300 hover:bg-opacity-30';
      case 'success':
        return selectedType === type
          ? 'bg-green-500 text-white'
          : 'bg-green-500 bg-opacity-20 text-green-300 hover:bg-opacity-30';
      case 'info':
        return selectedType === type
          ? 'bg-blue-500 text-white'
          : 'bg-blue-500 bg-opacity-20 text-blue-300 hover:bg-opacity-30';
      default:
        return selectedType === type
          ? 'bg-purple-500 text-white'
          : 'bg-purple-500 bg-opacity-20 text-purple-300 hover:bg-opacity-30';
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">السجلات</h1>
          <p className="text-gray-400">سجل جميع عمليات التطبيق</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleExportLogs}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg font-semibold flex items-center gap-2 transition-all duration-200"
          >
            <Download size={18} /> تحميل
          </button>

          <button
            onClick={handleClearLogs}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold flex items-center gap-2 transition-all duration-200"
          >
            <Trash2 size={18} /> حذف
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 bg-white bg-opacity-5 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={20} />
          <span className="font-semibold">الفلاتر:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', 'info', 'warning', 'error', 'success'] as LogType[]).map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 capitalize ${getLogBadgeColor(
                type
              )}`}
            >
              {type === 'all' ? 'الكل' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Logs List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full" />
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="bg-white bg-opacity-5 backdrop-blur-xl border border-purple-500 border-opacity-20 rounded-xl p-12 text-center">
          <p className="text-gray-400">لا توجد سجلات</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className={`p-4 rounded-lg border border-opacity-20 border-gray-500 ${getLogColor(log.type)}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-1 rounded text-xs font-bold capitalize ${getLogColor(log.type)}`}>
                      {log.type}
                    </span>
                    {log.source && <span className="text-xs text-gray-400">من: {log.source}</span>}
                  </div>
                  <p className="text-sm">{log.message}</p>
                </div>

                <div className="text-xs text-gray-400 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleString('ar-SA')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

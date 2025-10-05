import { useState, useEffect } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  RefreshCw,
  Server,
  Plus,
  Edit2,
  Trash2,
  X,
  Save,
} from "lucide-react";
import type { ServiceType } from "../data/services";
import { servicesData } from "../data/services";

export default function Home() {
  const [services, setServices] = useState<ServiceType[]>(servicesData);
  const [lastCheck, setLastCheck] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<ServiceType | null>(
    null
  );
  const [formData, setFormData] = useState({ name: "", url: "" });
  const [exportData, setExportData] = useState("");
  const [showExport, setShowExport] = useState(false);

  const checkService = async (service: ServiceType) => {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const response = await fetch(service.url, {
        method: "HEAD",
        mode: "no-cors",
        signal: controller.signal,
      });

      clearTimeout(timeout);
      const responseTime = Date.now() - start;

      return {
        ...service,
        status: "online",
        responseTime,
        lastChecked: new Date(),
      };
    } catch (err) {
      console.error(`Error checking ${service.name}:`, err);
      return {
        ...service,
        status: "offline",
        responseTime: Date.now() - start,
        lastChecked: new Date(),
      };
    }
  };

  const checkAllServices = async () => {
    setServices((prev) => prev.map((s) => ({ ...s, status: "checking" })));

    const results = (await Promise.all(
      services.map(checkService)
    )) as ServiceType[];
    setServices(results);
    setLastCheck(new Date());
  };

  useEffect(() => {
    checkAllServices();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(checkAllServices, 30000);
    return () => clearInterval(interval);
  }, [autoRefresh, services]);

  const openAddModal = () => {
    setEditingService(null);
    setFormData({ name: "", url: "" });
    setShowModal(true);
  };

  const openEditModal = (service: ServiceType) => {
    setEditingService(service);
    setFormData({ name: service.name, url: service.url });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingService(null);
    setFormData({ name: "", url: "" });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (editingService) {
      // Update existing service
      setServices((prev) =>
        prev.map((s) =>
          s.id === editingService.id
            ? {
                ...s,
                name: formData.name,
                url: formData.url,
                status: "checking",
              }
            : s
        )
      );
    } else {
      // Add new service
      const newService: ServiceType = {
        id: Date.now(),
        name: formData.name,
        url: formData.url,
        status: "checking",
        responseTime: 0,
        lastChecked: new Date(),
      };
      setServices((prev) => [...prev, newService]);
    }

    closeModal();
  };

  const deleteService = (id: number) => {
    if (confirm("Are you sure you want to delete this service?")) {
      setServices((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const exportToText = () => {
    const data = services.map((s) => ({
      name: s.name,
      url: s.url,
    }));
    const text = JSON.stringify(data, null, 2);
    setExportData(text);
    setShowExport(true);
  };

  const importFromText = () => {
    const text = prompt("Paste your JSON data here:");
    if (text) {
      try {
        const data = JSON.parse(text);
        const importedServices = data.map(
          (s: { name: unknown; url: unknown }, index: number) => ({
            id: Date.now() + index,
            name: s.name,
            url: s.url,
            status: "checking",
            responseTime: 0,
          })
        );
        setServices(importedServices);
        alert("Services imported successfully!");
      } catch (err) {
        console.error("Error importing services:", err);
        alert("Invalid JSON format!");
      }
    }
  };

  const downloadAsFile = () => {
    const data = services.map((s) => ({
      name: s.name,
      url: s.url,
    }));
    const text = JSON.stringify(data, null, 2);
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `server-monitor-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-500";
      case "offline":
        return "bg-red-500";
      case "checking":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "online":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "offline":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case "checking":
        return <RefreshCw className="w-5 h-5 text-yellow-500 animate-spin" />;
      default:
        return <Activity className="w-5 h-5 text-gray-500" />;
    }
  };

  const onlineCount = services.filter((s) => s.status === "online").length;
  const offlineCount = services.filter((s) => s.status === "offline").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Server className="w-8 h-8 text-blue-400" />
              <h1 className="text-3xl font-bold">Fedora Server Monitor</h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={importFromText}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium transition-all"
              >
                Import
              </button>
              <button
                onClick={downloadAsFile}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-all"
              >
                Download
              </button>
              <button
                onClick={exportToText}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium transition-all"
              >
                Export
              </button>
              <button
                onClick={openAddModal}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Service
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  autoRefresh
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-gray-600 hover:bg-gray-700"
                }`}
              >
                Auto-refresh: {autoRefresh ? "ON" : "OFF"}
              </button>
              <button
                onClick={checkAllServices}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-all flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh Now
              </button>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <div className="text-sm text-gray-400 mb-1">Total Services</div>
              <div className="text-2xl font-bold">{services.length}</div>
            </div>
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <div className="text-sm text-gray-400 mb-1">Online</div>
              <div className="text-2xl font-bold text-green-400">
                {onlineCount}
              </div>
            </div>
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <div className="text-sm text-gray-400 mb-1">Offline</div>
              <div className="text-2xl font-bold text-red-400">
                {offlineCount}
              </div>
            </div>
          </div>
        </div>

        {/* Services List */}
        <div className="space-y-4">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-slate-600 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <div
                    className={`w-3 h-3 rounded-full ${getStatusColor(
                      service.status
                    )} animate-pulse`}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getStatusIcon(service.status)}
                      <h3 className="text-xl font-semibold">{service.name}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          service.status === "online"
                            ? "bg-green-500/20 text-green-400"
                            : service.status === "offline"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}
                      >
                        {service.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-400">{service.url}</div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  {service.responseTime > 0 && (
                    <div className="text-right">
                      <div className="text-gray-400 text-sm mb-1">
                        Response Time
                      </div>
                      <div className="font-semibold text-blue-400">
                        {service.responseTime}ms
                      </div>
                    </div>
                  )}
                  {service.lastChecked && (
                    <div className="text-right">
                      <div className="text-gray-400 text-sm mb-1">
                        Last Checked
                      </div>
                      <div className="font-semibold text-sm">
                        {service.lastChecked.toLocaleTimeString()}
                      </div>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(service)}
                      className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteService(service.id)}
                      className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500 flex items-center justify-center gap-2">
          <Clock className="w-4 h-4" />
          Last updated: {lastCheck.toLocaleTimeString()}
          {autoRefresh && (
            <span className="ml-2">(Auto-refresh every 30s)</span>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">
                {editingService ? "Edit Service" : "Add New Service"}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  Service Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Frontend"
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">
                  Service URL
                </label>
                <input
                  type="url"
                  value={formData.url}
                  onChange={(e) =>
                    setFormData({ ...formData, url: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., http://your-domain.com"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {editingService ? "Update" : "Add"} Service
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg font-medium transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-lg p-6 w-full max-w-2xl border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Export Services Data</h2>
              <button
                onClick={() => setShowExport(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <textarea
              value={exportData}
              readOnly
              className="w-full h-64 px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              onClick={(e) => e.target.select()}
            />

            <div className="mt-4 flex gap-3">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(exportData);
                  alert("Copied to clipboard!");
                }}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-all"
              >
                Copy to Clipboard
              </button>
              <button
                onClick={() => setShowExport(false)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg font-medium transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { endpoints } from '../api/endpoints';
import type { ClientCreate, ClientUpdateAction } from '../types/schema';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export const Clients = () => {
    const [createData, setCreateData] = useState<ClientCreate>({ name: '', account_code: '' });
    const [statusData, setStatusData] = useState<{ id: string; action: ClientUpdateAction }>({
        id: '', action: { is_active: false }
    });

    const [createState, setCreateState] = useState<{ status: 'idle' | 'loading' | 'success' | 'error', message: string }>({ status: 'idle', message: '' });
    const [updateState, setUpdateState] = useState<{ status: 'idle' | 'loading' | 'success' | 'error', message: string }>({ status: 'idle', message: '' });

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateState({ status: 'loading', message: '' });
        try {
            const res = await endpoints.createClient(createData);
            setCreateState({ status: 'success', message: `Client ID ${res.id} created successfully!` });
            setCreateData({ name: '', account_code: '' });
        } catch (err: any) {
            setCreateState({ status: 'error', message: err.response?.data?.detail?.[0]?.msg || 'Error creating client' });
        }
    };

    const handleStatusUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setUpdateState({ status: 'loading', message: '' });
        if (!statusData.id) return;
        try {
            const res = await endpoints.changeClientStatus(parseInt(statusData.id), statusData.action);
            setUpdateState({ status: 'success', message: `Client ID ${res.id} status updated to ${res.is_active ? 'Active' : 'Inactive'}!` });
            setStatusData({ id: '', action: { is_active: false } });
        } catch (err: any) {
            setUpdateState({ status: 'error', message: err.response?.data?.detail?.[0]?.msg || 'Error updating client status' });
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold mb-2">Client Management</h1>
                <p className="text-text-muted">Create and manage client accounts.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Create Client Form */}
                <div className="bg-surface rounded-xl border border-border p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded bg-primary/20 text-primary flex items-center justify-center text-sm">1</span>
                        Create Client
                    </h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Client Name</label>
                            <input
                                type="text"
                                required
                                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                value={createData.name}
                                onChange={e => setCreateData({ ...createData, name: e.target.value })}
                                placeholder="UNICEF Sub-office"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Account Code</label>
                            <input
                                type="text"
                                required
                                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                value={createData.account_code}
                                onChange={e => setCreateData({ ...createData, account_code: e.target.value })}
                                placeholder="UNICEF-001"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={createState.status === 'loading'}
                            className="w-full bg-primary hover:bg-primary-hover text-white rounded-lg px-4 py-2.5 font-medium transition-colors flex justify-center items-center gap-2"
                        >
                            {createState.status === 'loading' && <Loader2 size={18} className="animate-spin" />}
                            Create Client
                        </button>

                        {createState.status === 'success' && (
                            <div className="flex items-center gap-2 text-green-400 text-sm mt-4 p-3 bg-green-400/10 rounded-lg">
                                <CheckCircle2 size={16} />
                                {createState.message}
                            </div>
                        )}
                        {createState.status === 'error' && (
                            <div className="flex items-center gap-2 text-red-400 text-sm mt-4 p-3 bg-red-400/10 rounded-lg">
                                <AlertCircle size={16} />
                                {createState.message}
                            </div>
                        )}
                    </form>
                </div>

                {/* Update Client Status Form */}
                <div className="bg-surface rounded-xl border border-border p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded bg-primary/20 text-primary flex items-center justify-center text-sm">2</span>
                        Update Status
                    </h2>
                    <form onSubmit={handleStatusUpdate} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Client ID</label>
                            <input
                                type="number"
                                required
                                min="1"
                                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                value={statusData.id}
                                onChange={e => setStatusData({ ...statusData, id: e.target.value })}
                                placeholder="1"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">New Status</label>
                            <select
                                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-text-main"
                                value={statusData.action.is_active ? 'true' : 'false'}
                                onChange={e => setStatusData({ ...statusData, action: { is_active: e.target.value === 'true' } })}
                            >
                                <option value="false">Inactive / Disabled</option>
                                <option value="true">Active / Enabled</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={updateState.status === 'loading'}
                            className="w-full bg-surface-hover hover:bg-border text-text-main border border-border rounded-lg px-4 py-2.5 font-medium transition-colors flex justify-center items-center gap-2"
                        >
                            {updateState.status === 'loading' && <Loader2 size={18} className="animate-spin" />}
                            Update Status
                        </button>

                        {updateState.status === 'success' && (
                            <div className="flex items-center gap-2 text-green-400 text-sm mt-4 p-3 bg-green-400/10 rounded-lg">
                                <CheckCircle2 size={16} />
                                {updateState.message}
                            </div>
                        )}
                        {updateState.status === 'error' && (
                            <div className="flex items-center gap-2 text-red-400 text-sm mt-4 p-3 bg-red-400/10 rounded-lg">
                                <AlertCircle size={16} />
                                {updateState.message}
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

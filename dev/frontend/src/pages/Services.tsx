import React, { useState } from 'react';
import { endpoints } from '../api/endpoints';
import type { ServiceCreate, ServicePriceUpdateAction } from '../types/schema';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export const Services = () => {
    const [createData, setCreateData] = useState<ServiceCreate>({
        service_code: '',
        service_name: '',
        is_bundle: false,
        initial_unit_cost: '',
        currency_code: 'USD'
    });
    const [priceData, setPriceData] = useState<{ id: string; action: ServicePriceUpdateAction }>({
        id: '', action: { new_unit_cost: '', currency_code: 'USD' }
    });

    const [createState, setCreateState] = useState<{ status: 'idle' | 'loading' | 'success' | 'error', message: string }>({ status: 'idle', message: '' });
    const [priceState, setPriceState] = useState<{ status: 'idle' | 'loading' | 'success' | 'error', message: string }>({ status: 'idle', message: '' });

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateState({ status: 'loading', message: '' });
        try {
            const res = await endpoints.createService(createData);
            setCreateState({ status: 'success', message: `Service ID ${res.id} created successfully!` });
            setCreateData({ service_code: '', service_name: '', is_bundle: false, initial_unit_cost: '', currency_code: 'USD' });
        } catch (err: any) {
            setCreateState({ status: 'error', message: err.response?.data?.detail?.[0]?.msg || 'Error creating service' });
        }
    };

    const handlePriceUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setPriceState({ status: 'loading', message: '' });
        if (!priceData.id) return;
        try {
            const res = await endpoints.updateServicePrice(parseInt(priceData.id), priceData.action);
            setPriceState({ status: 'success', message: `Service price updated to ${res.unit_cost} ${res.currency_code}!` });
            setPriceData({ id: '', action: { new_unit_cost: '', currency_code: 'USD' } });
        } catch (err: any) {
            setPriceState({ status: 'error', message: err.response?.data?.detail?.[0]?.msg || 'Error updating service price' });
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold mb-2">Service Catalog</h1>
                <p className="text-text-muted">Manage services, bundles, and historical pricing.</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Create Service Form */}
                <div className="bg-surface rounded-xl border border-border p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded bg-primary/20 text-primary flex items-center justify-center text-sm">1</span>
                        Create Service
                    </h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-muted mb-1.5">Service Code</label>
                                <input
                                    type="text" required
                                    className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all"
                                    value={createData.service_code}
                                    onChange={e => setCreateData({ ...createData, service_code: e.target.value })}
                                    placeholder="IT-LAPTOP"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-muted mb-1.5">Is Bundle?</label>
                                <select
                                    className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all text-text-main"
                                    value={createData.is_bundle ? 'true' : 'false'}
                                    onChange={e => setCreateData({ ...createData, is_bundle: e.target.value === 'true' })}
                                >
                                    <option value="false">No (Single Service)</option>
                                    <option value="true">Yes (Bundle)</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Service Name</label>
                            <input
                                type="text" required
                                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all"
                                value={createData.service_name}
                                onChange={e => setCreateData({ ...createData, service_name: e.target.value })}
                                placeholder="Standard Standard Laptop Provisioning"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-muted mb-1.5">Initial Unit Cost</label>
                                <input
                                    type="number" step="0.01" required min="0"
                                    className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all"
                                    value={createData.initial_unit_cost}
                                    onChange={e => setCreateData({ ...createData, initial_unit_cost: e.target.value })}
                                    placeholder="1200.00"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-muted mb-1.5">Currency</label>
                                <input
                                    type="text" required maxLength={3}
                                    className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all"
                                    value={createData.currency_code}
                                    onChange={e => setCreateData({ ...createData, currency_code: e.target.value.toUpperCase() })}
                                    placeholder="USD"
                                />
                            </div>
                        </div>

                        <button
                            type="submit" disabled={createState.status === 'loading'}
                            className="w-full bg-primary hover:bg-primary-hover text-white rounded-lg px-4 py-2.5 font-medium transition-colors flex justify-center items-center gap-2 mt-2"
                        >
                            {createState.status === 'loading' && <Loader2 size={18} className="animate-spin" />}
                            Create Service
                        </button>

                        {createState.status === 'success' && (
                            <div className="flex items-center gap-2 text-green-400 text-sm mt-4 p-3 bg-green-400/10 rounded-lg">
                                <CheckCircle2 size={16} />{createState.message}
                            </div>
                        )}
                        {createState.status === 'error' && (
                            <div className="flex items-center gap-2 text-red-400 text-sm mt-4 p-3 bg-red-400/10 rounded-lg">
                                <AlertCircle size={16} />{createState.message}
                            </div>
                        )}
                    </form>
                </div>

                {/* Update Service Price Form */}
                <div className="bg-surface rounded-xl border border-border p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded bg-primary/20 text-primary flex items-center justify-center text-sm">2</span>
                        Update Price (SCD Type 2)
                    </h2>
                    <form onSubmit={handlePriceUpdate} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Service ID</label>
                            <input
                                type="number" required min="1"
                                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all"
                                value={priceData.id}
                                onChange={e => setPriceData({ ...priceData, id: e.target.value })}
                                placeholder="1"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-muted mb-1.5">New Unit Cost</label>
                                <input
                                    type="number" step="0.01" required min="0"
                                    className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all"
                                    value={priceData.action.new_unit_cost}
                                    onChange={e => setPriceData({ ...priceData, action: { ...priceData.action, new_unit_cost: e.target.value } })}
                                    placeholder="1250.00"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-muted mb-1.5">Currency</label>
                                <input
                                    type="text" required maxLength={3}
                                    className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all"
                                    value={priceData.action.currency_code}
                                    onChange={e => setPriceData({ ...priceData, action: { ...priceData.action, currency_code: e.target.value.toUpperCase() } })}
                                    placeholder="USD"
                                />
                            </div>
                        </div>

                        <button
                            type="submit" disabled={priceState.status === 'loading'}
                            className="w-full mt-2 bg-surface-hover hover:bg-border text-text-main border border-border rounded-lg px-4 py-2.5 font-medium transition-colors flex justify-center items-center gap-2"
                        >
                            {priceState.status === 'loading' && <Loader2 size={18} className="animate-spin" />}
                            Publish New Price
                        </button>

                        {priceState.status === 'success' && (
                            <div className="flex items-center gap-2 text-green-400 text-sm mt-4 p-3 bg-green-400/10 rounded-lg">
                                <CheckCircle2 size={16} />{priceState.message}
                            </div>
                        )}
                        {priceState.status === 'error' && (
                            <div className="flex items-center gap-2 text-red-400 text-sm mt-4 p-3 bg-red-400/10 rounded-lg">
                                <AlertCircle size={16} />{priceState.message}
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

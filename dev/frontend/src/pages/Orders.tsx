import React, { useState } from 'react';
import { endpoints } from '../api/endpoints';
import type { OrderCreateCommand, OrderApproveAction } from '../types/schema';
import { CheckCircle2, AlertCircle, Loader2, Plus, Trash2 } from 'lucide-react';

export const Orders = () => {
    const [createData, setCreateData] = useState<OrderCreateCommand>({
        client_id: 0,
        reference_no: '',
        line_items: [{ service_id: 0, quantity: 1 }]
    });
    const [approveData, setApproveData] = useState<{ id: string; action: OrderApproveAction }>({
        id: '', action: { status: 'APPROVED' }
    });

    const [createState, setCreateState] = useState<{ status: 'idle' | 'loading' | 'success' | 'error', message: string }>({ status: 'idle', message: '' });
    const [approveState, setApproveState] = useState<{ status: 'idle' | 'loading' | 'success' | 'error', message: string }>({ status: 'idle', message: '' });

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateState({ status: 'loading', message: '' });
        try {
            const res = await endpoints.draftOrder(createData);
            setCreateState({ status: 'success', message: `Order Draft ID ${res.id} created successfully!` });
            setCreateData({ client_id: 0, reference_no: '', line_items: [{ service_id: 0, quantity: 1 }] });
        } catch (err: any) {
            setCreateState({ status: 'error', message: err.response?.data?.detail?.[0]?.msg || 'Error creating order draft' });
        }
    };

    const handleApprove = async (e: React.FormEvent) => {
        e.preventDefault();
        setApproveState({ status: 'loading', message: '' });
        if (!approveData.id) return;
        try {
            const res = await endpoints.approveOrder(parseInt(approveData.id), approveData.action);
            setApproveState({ status: 'success', message: `Order ID ${res.id} has been Approved!` });
            setApproveData({ id: '', action: { status: 'APPROVED' } });
        } catch (err: any) {
            setApproveState({ status: 'error', message: err.response?.data?.detail?.[0]?.msg || 'Error approving order' });
        }
    };

    const addLineItem = () => {
        setCreateData({
            ...createData,
            line_items: [...createData.line_items, { service_id: 0, quantity: 1 }]
        });
    };

    const removeLineItem = (index: number) => {
        const newItems = createData.line_items.filter((_, i) => i !== index);
        setCreateData({ ...createData, line_items: newItems });
    };

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold mb-2">Order Fulfillment</h1>
                <p className="text-text-muted">Draft new orders and approve them to initiate fulfillment.</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Draft Order Form */}
                <div className="bg-surface rounded-xl border border-border p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded bg-primary/20 text-primary flex items-center justify-center text-sm">1</span>
                        Draft Order
                    </h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-muted mb-1.5">Client ID</label>
                                <input
                                    type="number" required min="1"
                                    className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all"
                                    value={createData.client_id || ''}
                                    onChange={e => setCreateData({ ...createData, client_id: parseInt(e.target.value) || 0 })}
                                    placeholder="1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-muted mb-1.5">Reference No</label>
                                <input
                                    type="text" required
                                    className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all"
                                    value={createData.reference_no}
                                    onChange={e => setCreateData({ ...createData, reference_no: e.target.value })}
                                    placeholder="REQ-2026-001"
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2 mt-4">
                                <label className="block text-sm font-medium text-text-muted">Line Items</label>
                                <button
                                    type="button" onClick={addLineItem}
                                    className="text-xs flex items-center gap-1 text-primary hover:text-primary-hover px-2 py-1 rounded-md hover:bg-primary/10 transition-colors"
                                >
                                    <Plus size={14} /> Add Item
                                </button>
                            </div>

                            <div className="space-y-3">
                                {createData.line_items.map((item, index) => (
                                    <div key={index} className="flex gap-3 items-start">
                                        <div className="flex-1">
                                            <input
                                                type="number" required min="1" placeholder="Service ID"
                                                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary transition-all"
                                                value={item.service_id || ''}
                                                onChange={e => {
                                                    const newItems = [...createData.line_items];
                                                    newItems[index].service_id = parseInt(e.target.value) || 0;
                                                    setCreateData({ ...createData, line_items: newItems });
                                                }}
                                            />
                                        </div>
                                        <div className="w-24">
                                            <input
                                                type="number" required min="1" placeholder="Qty"
                                                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary transition-all"
                                                value={item.quantity || ''}
                                                onChange={e => {
                                                    const newItems = [...createData.line_items];
                                                    newItems[index].quantity = parseInt(e.target.value) || 0;
                                                    setCreateData({ ...createData, line_items: newItems });
                                                }}
                                            />
                                        </div>
                                        <button
                                            type="button" onClick={() => removeLineItem(index)}
                                            disabled={createData.line_items.length === 1}
                                            className="p-2 mt-0.5 text-text-muted hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-text-muted"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit" disabled={createState.status === 'loading'}
                            className="w-full bg-primary hover:bg-primary-hover text-white rounded-lg px-4 py-2.5 font-medium transition-colors flex justify-center items-center gap-2 mt-6"
                        >
                            {createState.status === 'loading' && <Loader2 size={18} className="animate-spin" />}
                            Draft Order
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

                {/* Approve Order Form */}
                <div className="bg-surface rounded-xl border border-border p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded bg-primary/20 text-primary flex items-center justify-center text-sm">2</span>
                        Approve Order
                    </h2>
                    <form onSubmit={handleApprove} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Order ID</label>
                            <input
                                type="number" required min="1"
                                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all"
                                value={approveData.id}
                                onChange={e => setApproveData({ ...approveData, id: e.target.value })}
                                placeholder="1"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Decision</label>
                            <select
                                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:border-primary transition-all text-text-main"
                                value={approveData.action.status}
                                onChange={e => setApproveData({ ...approveData, action: { status: e.target.value } })}
                            >
                                <option value="APPROVED">Approve (Compute Final Costs)</option>
                            </select>
                        </div>

                        <button
                            type="submit" disabled={approveState.status === 'loading'}
                            className="w-full bg-surface-hover hover:bg-border text-text-main border border-border rounded-lg px-4 py-2.5 font-medium transition-colors flex justify-center items-center gap-2 mt-6"
                        >
                            {approveState.status === 'loading' && <Loader2 size={18} className="animate-spin" />}
                            Submit Approval
                        </button>

                        {approveState.status === 'success' && (
                            <div className="flex items-center gap-2 text-green-400 text-sm mt-4 p-3 bg-green-400/10 rounded-lg">
                                <CheckCircle2 size={16} />{approveState.message}
                            </div>
                        )}
                        {approveState.status === 'error' && (
                            <div className="flex items-center gap-2 text-red-400 text-sm mt-4 p-3 bg-red-400/10 rounded-lg">
                                <AlertCircle size={16} />{approveState.message}
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

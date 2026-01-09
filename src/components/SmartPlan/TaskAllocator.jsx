import React, { useState } from 'react';
import { usePlan } from '../../contexts/PlanContext';
import AnimatedNumber from './AnimatedNumber';

export default function TaskAllocator() {
    const { state, dispatch } = usePlan();

    const [newTask, setNewTask] = useState({ name: '', cost: '', priority: 5, urgency: 5, category: 'Survival' });

    const handleAdd = () => {
        if (!newTask.name || !newTask.cost) return;
        dispatch({
            type: 'ADD_TASK',
            payload: { ...newTask, cost: Number(newTask.cost), priority: Number(newTask.priority), urgency: Number(newTask.urgency) }
        });
        setNewTask({ name: '', cost: '', priority: 5, urgency: 5, category: 'Survival' }); // Reset
    };

    // Simple Mock Allocation Logic (for visualization only in this phase)
    // Real logic will be complex. Here we just sum up.
    const totalPlanned = state.tasks.reduce((acc, t) => acc + t.cost, 0);
    const remaining = state.totalIncome - totalPlanned;

    return (
        <div className="card" style={{ maxWidth: '800px', margin: '2rem auto' }}>
            <div className="card-header">
                <h2 className="card-title">Tactical Allocation</h2>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SAFE TO SPEND</div>
                    <div style={{
                        fontSize: '1.5rem',
                        fontFamily: 'var(--font-mono)',
                        color: remaining < 0 ? 'var(--signal-red)' : 'var(--signal-green)'
                    }}>
                        $<AnimatedNumber value={remaining} />
                    </div>
                </div>
            </div>

            {/* ADD TASK FORM */}
            <div style={{ background: 'var(--bg-panel)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', border: '1px solid var(--border-subtle)' }}>
                <h4 style={{ fontSize: '0.85rem', marginBottom: '1rem', textTransform: 'uppercase' }}>Add Commitment</h4>
                <div className="dashboard-grid" style={{ padding: 0, gap: '1rem', gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                    <div>
                        <label>Task Name</label>
                        <input value={newTask.name} onChange={e => setNewTask({ ...newTask, name: e.target.value })} placeholder="e.g. Rent" />
                    </div>
                    <div>
                        <label>Cost ($)</label>
                        <input type="number" value={newTask.cost} onChange={e => setNewTask({ ...newTask, cost: e.target.value })} placeholder="0.00" />
                    </div>
                    <div>
                        <label>Priority (1-10)</label>
                        <input type="number" min="1" max="10" value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })} />
                    </div>
                    <div>
                        <label>Urgency (1-10)</label>
                        <input type="number" min="1" max="10" value={newTask.urgency} onChange={e => setNewTask({ ...newTask, urgency: e.target.value })} />
                    </div>
                </div>
                <div className="flex gap-md mt-md">
                    <div style={{ flex: 1 }}>
                        <label>Category</label>
                        <select value={newTask.category} onChange={e => setNewTask({ ...newTask, category: e.target.value })}>
                            <option value="Survival">Survival</option>
                            <option value="Lifestyle">Lifestyle</option>
                            <option value="Growth">Growth</option>
                        </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                        <button className="btn btn-primary" onClick={handleAdd}>ADD VECTOR</button>
                    </div>
                </div>
            </div>

            {/* TASK LIST */}
            <div className="flex flex-col gap-sm">
                {state.tasks.map(task => (
                    <div key={task.id} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '1rem',
                        background: 'var(--bg-dark)',
                        borderLeft: `4px solid ${task.category === 'Survival' ? 'var(--signal-green)' :
                            task.category === 'Lifestyle' ? 'var(--signal-blue)' : 'var(--signal-amber)'
                            }`
                    }}>
                        <div>
                            <div style={{ fontWeight: 'bold' }}>{task.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                P:{task.priority} | U:{task.urgency} | {task.category}
                            </div>
                        </div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem' }}>
                            ${task.cost.toFixed(2)}
                        </div>
                    </div>
                ))}
                {state.tasks.length === 0 && (
                    <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                        No commitments vectoring. Add tasks above.
                    </div>
                )}
            </div>
        </div>
    );
}

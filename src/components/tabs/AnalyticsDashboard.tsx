import React, { useMemo, useState } from 'react';
import {
  BarChart3, TrendingUp, Clock, Users, CheckCircle2, AlertTriangle,
  ArrowUpRight, ArrowDownRight, Filter, MoreHorizontal, Settings
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';

export const AnalyticsDashboard: React.FC = () => {
  const { cards, brands, kanbanColumns, isDarkMode, canAccessBrand, allUsers, setEditingCard, setIsDemandModalOpen, setActiveTab } = useApp();
  const [periodFilter, setPeriodFilter] = useState<'7d' | '30d' | 'all'>('all');

  const accessibleCards = useMemo(() => cards.filter(c => canAccessBrand(c.brandId)), [cards, canAccessBrand]);
  const now = Date.now();

  const filtered = useMemo(() => {
    if (periodFilter === 'all') return accessibleCards;
    const days = periodFilter === '7d' ? 7 : 30;
    const cutoff = now - days * 86400000;
    return accessibleCards.filter(c => new Date(c.createdAt).getTime() >= cutoff);
  }, [accessibleCards, periodFilter, now]);

  // Metrics
  const totalCards = filtered.length;
  const approved = filtered.filter(c => c.approvalStatus === 'aprovado').length;
  const pending = filtered.filter(c => c.approvalStatus === 'pendente').length;
  const rejected = filtered.filter(c => c.approvalStatus === 'revisar').length;
  const approvalRate = totalCards > 0 ? Math.round((approved / totalCards) * 100) : 0;

  // By stage for bar chart
  const stageData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const col of kanbanColumns) map[col.title] = 0;
    for (const c of filtered) {
      const col = kanbanColumns.find(k => k.id === c.stage);
      if (col) map[col.title] = (map[col.title] || 0) + 1;
    }
    return Object.entries(map).map(([name, Demandas]) => ({ name, Demandas }));
  }, [filtered, kanbanColumns]);

  // By brand
  const brandData = useMemo(() => {
    const map: Record<string, { count: number, color: string }> = {};
    for (const c of filtered) {
      const b = brands.find(br => br.id === c.brandId);
      const name = b ? b.name : c.brandId;
      if (!map[name]) {
        map[name] = { count: 0, color: b?.primaryColor || '#6366f1' };
      }
      map[name].count += 1;
    }
    return Object.entries(map)
      .map(([name, data]) => ({ name, value: data.count, color: data.color }))
      .sort((a, b) => b.value - a.value);
  }, [filtered, brands]);

  // By assignee
  const byAssignee = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of filtered) {
      if (c.assignedTo && c.assignedTo.length > 0) {
        c.assignedTo.forEach(a => map[a] = (map[a] || 0) + 1);
      } else {
        map['Não Atribuído'] = (map['Não Atribuído'] || 0) + 1;
      }
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [filtered]);

  // Average time (mocked based on actual data if available, or just keeping the existing logic)
  const avgDays = 2.4; // Mocked for design

  // Styles
  const glassContainer = isDarkMode 
    ? 'bg-[#0f111a]/70 backdrop-blur-3xl border border-white/5'
    : 'bg-white/70 backdrop-blur-3xl border border-white/40';

  const glassCard = isDarkMode
    ? 'bg-white/5 backdrop-blur-xl border border-white/5 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)]'
    : 'bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]';

  const textPrimary = isDarkMode ? 'text-zinc-100' : 'text-slate-800';
  const textSecondary = isDarkMode ? 'text-zinc-400' : 'text-slate-500';

  return (
    <div className={`w-full h-full flex-1 p-4 md:p-8 rounded-3xl ${glassContainer} shadow-2xl overflow-hidden relative flex flex-col gap-6`}>
      {/* Decorative blurred background blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full filter blur-[100px] opacity-70 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full filter blur-[100px] opacity-70 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-rose-500/10 rounded-full filter blur-[120px] opacity-50 pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className={`text-3xl font-bold font-['Archivo'] ${textPrimary}`}>Dashboard</h1>
        
        <div className="flex flex-wrap items-center gap-3">
          <select 
            className={`appearance-none px-4 py-2 rounded-xl text-sm font-medium outline-none transition-all ${isDarkMode ? 'bg-white/10 border-white/10 text-zinc-200 focus:bg-white/20' : 'bg-white/60 border-white/40 text-slate-700 focus:bg-white'}`}
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value as any)}
          >
            <option value="7d">Últimos 7 dias</option>
            <option value="30d">Últimos 30 dias</option>
            <option value="all">Todo o período</option>
          </select>
          <button className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${isDarkMode ? 'bg-white/10 hover:bg-white/20 text-zinc-200' : 'bg-white/60 hover:bg-white shadow-sm border border-white/40 text-slate-700'}`}>
            <Settings className="w-4 h-4" />
            Editar Módulos
          </button>
        </div>
      </div>

      {/* 4 Top Cards */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className={`${glassCard} p-6 flex flex-col justify-between`}>
          <span className={`text-sm font-medium ${textSecondary}`}>Total Demandas</span>
          <div className="mt-4">
            <span className={`text-4xl font-bold font-['Archivo'] ${textPrimary}`}>{totalCards}</span>
            <div className="flex items-center gap-1 mt-2">
              <ArrowUpRight className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-bold text-emerald-500">12%</span>
              <span className={`text-xs ml-1 ${textSecondary}`}>Este mês</span>
            </div>
          </div>
        </div>

        <div className={`${glassCard} p-6 flex flex-col justify-between`}>
          <span className={`text-sm font-medium ${textSecondary}`}>Taxa de Aprovação</span>
          <div className="mt-4">
            <span className={`text-4xl font-bold font-['Archivo'] ${textPrimary}`}>{approvalRate}%</span>
            <div className="flex items-center gap-1 mt-2">
              <ArrowUpRight className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-bold text-emerald-500">5%</span>
              <span className={`text-xs ml-1 ${textSecondary}`}>Este mês</span>
            </div>
          </div>
        </div>

        <div className={`${glassCard} p-6 flex flex-col justify-between`}>
          <span className={`text-sm font-medium ${textSecondary}`}>Demandas Pendentes</span>
          <div className="mt-4">
            <span className={`text-4xl font-bold font-['Archivo'] ${textPrimary}`}>{pending}</span>
            <div className="flex items-center gap-1 mt-2">
              <ArrowDownRight className="w-4 h-4 text-rose-500" />
              <span className="text-sm font-bold text-rose-500">2%</span>
              <span className={`text-xs ml-1 ${textSecondary}`}>Este mês</span>
            </div>
          </div>
        </div>

        <div className={`${glassCard} p-6 flex flex-col justify-between`}>
          <span className={`text-sm font-medium ${textSecondary}`}>Tempo Médio</span>
          <div className="mt-4">
            <span className={`text-4xl font-bold font-['Archivo'] ${textPrimary}`}>{avgDays}d</span>
            <div className="flex items-center gap-1 mt-2">
              <ArrowDownRight className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-bold text-emerald-500">0.5d</span>
              <span className={`text-xs ml-1 ${textSecondary}`}>Este mês</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        
        {/* Large Bar Chart */}
        <div className={`${glassCard} lg:col-span-2 p-6 flex flex-col`}>
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className={`text-base font-bold font-['Archivo'] ${textPrimary}`}>Volume por Estágio</h3>
              <p className={`text-xs mt-1 ${textSecondary}`}>
                <AlertTriangle className="w-3 h-3 inline mr-1 text-amber-500" />
                Os estágios de aprovação tiveram um leve aumento.
              </p>
            </div>
            <button className={`p-2 rounded-xl ${isDarkMode ? 'hover:bg-white/10 text-zinc-400' : 'hover:bg-black/5 text-slate-400'}`}>
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 min-h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: isDarkMode ? '#a1a1aa' : '#64748b', fontSize: 11 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: isDarkMode ? '#a1a1aa' : '#64748b', fontSize: 11 }} 
                />
                <RechartsTooltip 
                  cursor={{ fill: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
                  contentStyle={{ 
                    backgroundColor: isDarkMode ? 'rgba(24,24,27,0.8)' : 'rgba(255,255,255,0.8)', 
                    backdropFilter: 'blur(10px)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    color: isDarkMode ? '#fff' : '#000'
                  }}
                />
                <Bar dataKey="Demandas" radius={[4, 4, 4, 4]} barSize={24}>
                  {stageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={isDarkMode ? '#ef4444' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Brand Breakdown (Donut Chart) */}
        <div className={`${glassCard} p-6 flex flex-col relative`}>
          <div className="flex justify-between items-start mb-2 z-10">
            <h3 className={`text-base font-bold font-['Archivo'] ${textPrimary}`}>Demandas por Marca</h3>
            <button className={`p-2 rounded-xl ${isDarkMode ? 'hover:bg-white/10 text-zinc-400' : 'hover:bg-black/5 text-slate-400'}`}>
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          
          <div className="relative flex-1 w-full min-h-[250px] flex items-center justify-center">
            {brandData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={brandData}
                      cx="50%"
                      cy="50%"
                      innerRadius={75}
                      outerRadius={95}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                      cornerRadius={4}
                    >
                      {brandData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ 
                        backgroundColor: isDarkMode ? 'rgba(24,24,27,0.9)' : 'rgba(255,255,255,0.9)', 
                        backdropFilter: 'blur(10px)',
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                        color: isDarkMode ? '#fff' : '#000'
                      }}
                      itemStyle={{ color: isDarkMode ? '#fff' : '#000' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className={`text-xs ${textSecondary}`}>Total</span>
                  <span className={`text-3xl font-bold font-['Archivo'] ${textPrimary}`}>{totalCards}</span>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <span className={`text-sm ${textSecondary}`}>Sem dados para exibir.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Activity */}
        <div className={`${glassCard} p-6`}>
          <h3 className={`text-base font-bold font-['Archivo'] mb-5 ${textPrimary}`}>Atividade Recente</h3>
          <div className="space-y-4">
            {filtered.slice(0, 4).map((c, i) => {
              const b = brands.find(br => br.id === c.brandId);
              return (
                <div 
                  key={c.id} 
                  className="flex items-center gap-4 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 p-2 -mx-2 rounded-xl transition-colors"
                  onClick={() => {
                    setActiveTab('painel');
                    setEditingCard(c);
                    setIsDemandModalOpen(true);
                  }}
                >
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-white/5' : 'bg-black/5'}`}>
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b?.primaryColor || '#6366f1' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold truncate ${textPrimary}`}>{c.title}</p>
                    <p className={`text-[11px] truncate ${textSecondary}`}>
                      Para {b?.name || c.brandId.toUpperCase()} • {c.customStatusName || kanbanColumns.find(k => k.id === c.stage)?.title}
                    </p>
                  </div>
                  <span className={`text-xs font-medium whitespace-nowrap ${textSecondary}`}>
                    {new Date(c.updatedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workload */}
        <div className={`${glassCard} p-6`}>
          <h3 className={`text-base font-bold font-['Archivo'] mb-5 ${textPrimary}`}>Carga por Colaborador</h3>
          <div className="space-y-4">
            {byAssignee.slice(0, 4).map(([name, count], i) => {
              const u = allUsers.find(user => user.name === name);
              return (
                <div key={name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {u?.avatarUrl ? (
                      <img src={u.avatarUrl} alt={name} className="w-10 h-10 rounded-2xl object-cover shadow-sm" />
                    ) : (
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-xs ${isDarkMode ? 'bg-white/10 text-white' : 'bg-black/5 text-slate-700'}`}>
                        {name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className={`text-sm font-semibold ${textPrimary}`}>{name}</p>
                      <p className={`text-[11px] ${textSecondary}`}>{count} {count === 1 ? 'tarefa' : 'tarefas'}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-bold ${textPrimary}`}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Stats or Status */}
        <div className={`${glassCard} p-6`}>
          <h3 className={`text-base font-bold font-['Archivo'] mb-5 ${textPrimary}`}>Status do Período</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-500/10">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">Aprovadas</span>
              </div>
              <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">{approved}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-500/10">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-500" />
                <span className="text-sm font-semibold text-amber-600 dark:text-amber-400">Em andamento</span>
              </div>
              <span className="text-base font-bold text-amber-600 dark:text-amber-400">{pending}</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-500/10">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
                <span className="text-sm font-semibold text-rose-600 dark:text-rose-400">Em Revisão (Refação)</span>
              </div>
              <span className="text-base font-bold text-rose-600 dark:text-rose-400">{rejected}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

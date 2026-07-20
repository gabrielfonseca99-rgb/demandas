import React, { useState } from 'react';
import { X, Plus, Edit2, Trash2, Shield, User as UserIcon } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { UserProfile } from '../types';

interface UserManagementModalProps {
  onClose: () => void;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({ onClose }) => {
  const { allUsers, setAllUsers, isDarkMode, currentUser } = useApp();
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [formData, setFormData] = useState<Partial<UserProfile>>({
    name: '',
    email: '',
    role: 'criativo',
    password: '',
    avatarUrl: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCreating) {
      const newUser: UserProfile = {
        id: `usr-${Date.now()}`,
        name: formData.name || '',
        email: formData.email || '',
        role: formData.role as UserProfile['role'] || 'criativo',
        password: formData.password || '',
        avatarColor: 'bg-indigo-600',
        avatarUrl: formData.avatarUrl
      };
      setAllUsers([...allUsers, newUser]);
      setIsCreating(false);
    } else if (editingUser) {
      setAllUsers(allUsers.map(u => 
        u.id === editingUser.id ? { ...u, ...formData } as UserProfile : u
      ));
      setEditingUser(null);
    }
  };

  const handleEdit = (user: UserProfile) => {
    setEditingUser(user);
    setFormData(user);
    setIsCreating(false);
  };

  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    if (id === currentUser.id) {
      alert("Você não pode excluir a si mesmo.");
      return;
    }
    setUserToDelete(id);
  };

  const confirmDeleteUser = () => {
    if (userToDelete) {
      setAllUsers(allUsers.filter(u => u.id !== userToDelete));
      setUserToDelete(null);
    }
  };

  const openCreate = () => {
    setFormData({
      name: '',
      email: '',
      role: 'criativo',
      password: '',
      avatarUrl: ''
    });
    setIsCreating(true);
    setEditingUser(null);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className={`w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh] ${isDarkMode ? 'bg-zinc-950 border border-zinc-800' : 'bg-white border border-slate-200'}`}>
        <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
          <h3 className={`font-bold text-lg flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            <UserIcon className="w-5 h-5 text-indigo-500" /> Gerenciamento de Usuários
          </h3>
          <button onClick={onClose} className={`p-1.5 rounded-xl transition ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-500'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex gap-6">
          <div className="flex-1">
            <div className="flex justify-between items-center mb-4">
              <h4 className={`text-sm font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Usuários Cadastrados ({allUsers.length})</h4>
              <button onClick={openCreate} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition flex items-center gap-1">
                <Plus className="w-4 h-4" /> Novo Usuário
              </button>
            </div>
            <div className="space-y-2">
              {allUsers.map(user => (
                <div key={user.id} className={`p-3 rounded-xl border flex items-center justify-between ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-center gap-3">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${user.avatarColor || 'bg-indigo-500'}`}>
                        {user.name.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{user.name}</p>
                      <p className={`text-xs ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>{user.email} • {user.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(user)} className="p-1.5 text-slate-400 hover:text-indigo-500 transition">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(user.id)} className="p-1.5 text-slate-400 hover:text-red-500 transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {(isCreating || editingUser) && (
            <div className={`w-1/3 p-4 rounded-xl border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
              <h4 className={`text-sm font-bold mb-4 ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                {isCreating ? 'Novo Usuário' : 'Editar Usuário'}
              </h4>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Nome</label>
                  <input type="text" required value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white focus:border-indigo-500' : 'bg-white border-slate-300 focus:border-indigo-500'}`} />
                </div>
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>E-mail</label>
                  <input type="email" required value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white focus:border-indigo-500' : 'bg-white border-slate-300 focus:border-indigo-500'}`} />
                </div>
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Senha</label>
                  <input type="password" required={isCreating} value={formData.password || ''} onChange={e => setFormData({...formData, password: e.target.value})} placeholder={editingUser ? '(deixe em branco para manter)' : ''} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white focus:border-indigo-500' : 'bg-white border-slate-300 focus:border-indigo-500'}`} />
                </div>
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Papel</label>
                  <select value={formData.role || 'criativo'} onChange={e => setFormData({...formData, role: e.target.value as any})} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white focus:border-indigo-500' : 'bg-white border-slate-300 focus:border-indigo-500'}`}>
                    <option value="admin">Administrador</option>
                    <option value="criativo">Criativo</option>
                    <option value="cliente">Cliente</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Foto (URL)</label>
                  <input type="url" value={formData.avatarUrl || ''} onChange={e => setFormData({...formData, avatarUrl: e.target.value})} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white focus:border-indigo-500' : 'bg-white border-slate-300 focus:border-indigo-500'}`} placeholder="https://" />
                </div>
                <div className="pt-2 flex gap-2">
                  <button type="button" onClick={() => {setIsCreating(false); setEditingUser(null)}} className="flex-1 py-2 text-xs font-bold bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 rounded-lg transition">Cancelar</button>
                  <button type="submit" className="flex-1 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition">Salvar</button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl w-full max-w-sm shadow-2xl flex flex-col overflow-hidden p-6`}>
            <h3 className={`font-bold text-lg mb-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Confirmar exclusão</h3>
            <p className={`text-sm mb-6 ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Tem certeza que deseja excluir este usuário?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setUserToDelete(null)}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition ${isDarkMode ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                Cancelar
              </button>
              <button
                onClick={confirmDeleteUser}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-red-600 text-white hover:bg-red-500 transition"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

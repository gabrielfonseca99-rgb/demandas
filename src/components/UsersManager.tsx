import React, { useState, useRef } from 'react';
import { useApp } from '../contexts/AppContext';
import { Users, Plus, Shield, ShieldAlert, Key, Edit, Trash2, Camera } from 'lucide-react';
import { UserProfile } from '../types';

export const UsersManager: React.FC = () => {
  const { allUsers, setAllUsers, isDarkMode, currentUser } = useApp();
  
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  
  const [userForm, setUserForm] = useState({ name: '', email: '', role: 'criativo', avatarUrl: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setUserForm({ name: '', email: '', role: 'criativo', avatarUrl: '' });
    setIsAddingUser(false);
    setEditingUserId(null);
  };

  const handleEditUser = (user: UserProfile) => {
    setUserForm({
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl || ''
    });
    setEditingUserId(user.id);
    setIsAddingUser(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserForm(prev => ({ ...prev, avatarUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingUserId) {
      setAllUsers(allUsers.map(u => {
        if (u.id === editingUserId) {
          return {
            ...u,
            name: userForm.name,
            email: userForm.email,
            role: userForm.role as any,
            avatarUrl: userForm.avatarUrl || u.avatarUrl
          };
        }
        return u;
      }));
    } else {
      const id = `usr_${Date.now()}`;
      const initials = userForm.name.substring(0, 2).toUpperCase();
      const avatar = userForm.avatarUrl || `https://ui-avatars.com/api/?name=${initials}&background=random`;
      
      setAllUsers([...allUsers, {
        id,
        name: userForm.name,
        email: userForm.email,
        role: userForm.role as any,
        avatarUrl: avatar,
        avatarColor: '#6366f1'
      }]);
    }
    
    resetForm();
  };

  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const confirmDeleteUser = () => {
    if (userToDelete) {
      setAllUsers(allUsers.filter(u => u.id !== userToDelete));
      setUserToDelete(null);
    }
  };

  const handleDeleteUser = (id: string) => {
    setUserToDelete(id);
    return; // disable the old code below

    if (id === currentUser.id) {
      alert('Você não pode excluir a si mesmo.');
      return;
    }
    if (window.confirm('Tem certeza que deseja excluir este usuário?')) {
      setAllUsers(allUsers.filter(u => u.id !== id));
    }
  };

  return (
    <div className={`p-6 space-y-6 ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-['Archivo'] flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-500" />
            Gerenciamento de Equipe
          </h2>
          <p className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Adicione, remova e gerencie os membros do seu time.
          </p>
        </div>
        {!isAddingUser && (
          <button
            onClick={() => { resetForm(); setIsAddingUser(true); }}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            Novo Usuário
          </button>
        )}
      </div>

      {isAddingUser && (
        <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-[#0f111a] border-zinc-800' : 'bg-white border-slate-200'}`}>
          <h3 className="text-lg font-bold mb-4">{editingUserId ? 'Editar Usuário' : 'Adicionar Novo Usuário'}</h3>
          <form onSubmit={handleSaveUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="md:col-span-2 flex items-center gap-4 mb-2">
              <div 
                className="w-16 h-16 rounded-full overflow-hidden bg-zinc-800 flex items-center justify-center border-2 border-dashed border-zinc-700 relative group cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                {userForm.avatarUrl ? (
                  <img src={userForm.avatarUrl} alt="Avatar Preview" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-6 h-6 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                )}
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <p className={`text-sm font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Foto de Perfil</p>
                <p className={`text-xs ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>Clique para fazer upload da imagem</p>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                />
              </div>
            </div>

            <div>
              <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Nome Completo
              </label>
              <input
                required
                type="text"
                value={userForm.name}
                onChange={e => setUserForm({ ...userForm, name: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm outline-none transition ${isDarkMode ? 'bg-zinc-900 border-zinc-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-200 focus:border-indigo-500'}`}
              />
            </div>

            <div>
              <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                E-mail
              </label>
              <input
                required
                type="email"
                value={userForm.email}
                onChange={e => setUserForm({ ...userForm, email: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm outline-none transition ${isDarkMode ? 'bg-zinc-900 border-zinc-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-200 focus:border-indigo-500'}`}
              />
            </div>

            <div>
              <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Função (Role)
              </label>
              <select
                value={userForm.role}
                onChange={e => setUserForm({ ...userForm, role: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm outline-none transition ${isDarkMode ? 'bg-zinc-900 border-zinc-800 focus:border-indigo-500' : 'bg-slate-50 border-slate-200 focus:border-indigo-500'}`}
              >
                <option value="admin">Administrador</option>
                <option value="criativo">Criativo</option>                
                <option value="cliente">Cliente</option>
              </select>
            </div>

            <div className="md:col-span-2 flex items-center justify-end gap-3 mt-2">
              <button
                type="button"
                onClick={resetForm}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-slate-100 text-slate-600'}`}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-xl text-sm font-bold transition"
              >
                {editingUserId ? 'Salvar Alterações' : 'Salvar Usuário'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {allUsers.map(user => (
          <div
            key={user.id}
            className={`p-5 rounded-2xl border flex flex-col gap-4 ${isDarkMode ? 'bg-[#0f111a] border-zinc-800' : 'bg-white border-slate-200'}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img src={user.avatarUrl} alt={user.name} className="w-12 h-12 rounded-full object-cover border border-zinc-700/50" />
                <div>
                  <h4 className="font-bold text-sm">{user.name}</h4>
                  <p className={`text-xs ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>{user.email}</p>
                </div>
              </div>
              {user.role === 'admin' ? (
                <div title="Administrador"><ShieldAlert className="w-5 h-5 text-rose-500 shrink-0" /></div>
              ) : (
                <div title={user.role}><Shield className="w-5 h-5 text-indigo-400 shrink-0" /></div>
              )}
            </div>
            
            <div className="flex items-center justify-between border-t pt-3 mt-1 border-zinc-800/50">
              <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded bg-zinc-900 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500 bg-slate-100'}`}>
                {user.role}
              </span>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEditUser(user)}
                  className="p-1.5 rounded-lg text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition"
                  title="Editar Usuário"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteUser(user.id)}
                  className="p-1.5 rounded-lg text-rose-400 hover:text-rose-500 hover:bg-rose-500/10 transition"
                  title="Excluir Usuário"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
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

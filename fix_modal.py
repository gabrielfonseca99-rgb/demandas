import re

with open("src/components/UserManagementModal.tsx", "r") as f:
    text = f.read()

# Replace the two modals with one
modal = """      {/* Delete Confirmation Modal */}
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
      )}"""

# It appears twice, so we split and join
text = text.replace(modal + "\n" + modal, modal)

with open("src/components/UserManagementModal.tsx", "w") as f:
    f.write(text)

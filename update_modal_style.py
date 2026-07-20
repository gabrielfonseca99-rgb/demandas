import re

with open("src/components/DemandModal.tsx", "r") as f:
    text = f.read()

bad = """  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col text-left animate-in fade-in duration-200 ${isDarkMode ? "bg-[#0f111a] text-zinc-100" : "bg-slate-50 text-slate-800"}`}
    >
      {/* Container */}
      <div
        className={`w-full h-full flex flex-col flex-1 overflow-hidden relative animate-in zoom-in-95 duration-200 ${
          isDarkMode
            ? "bg-[#0f111a] border-zinc-800 text-zinc-100"
            : "bg-white border-slate-200 text-slate-800"
        }`}
        style={{ borderTop: `6px solid ${priorityColor}` }}
      >"""

good = """  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-12 animate-in fade-in duration-200 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Container */}
      <div
        className={`w-full max-w-[1400px] h-full max-h-[90vh] flex flex-col flex-1 overflow-hidden relative rounded-xl shadow-2xl animate-in zoom-in-95 duration-200 ${
          isDarkMode
            ? "bg-[#0f111a] border border-zinc-800 text-zinc-100"
            : "bg-white border border-slate-200 text-slate-800"
        }`}
        style={{ borderTop: `6px solid ${priorityColor}` }}
        onClick={(e) => e.stopPropagation()}
      >"""

text = text.replace(bad, good)

with open("src/components/DemandModal.tsx", "w") as f:
    f.write(text)


import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50 py-3">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-emerald-600 p-1.5 rounded-lg shadow-sm">
              <i className="fas fa-language text-white text-sm"></i>
            </div>
            <h1 className="text-lg font-black text-gray-800 basque-font tracking-tight">
              Euskal<span className="text-emerald-600">Aditzak</span>
            </h1>
          </div>
          
          <div id="stats-placeholder"></div>
        </div>
      </header>

      <main className="flex-grow max-w-5xl mx-auto w-full px-4 py-4">
        {children}
      </main>

      <footer className="bg-gray-50 border-t border-gray-100 py-3 mt-auto">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-[9px] font-black uppercase tracking-widest">
            © {new Date().getFullYear()} EuskalAditzak
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;

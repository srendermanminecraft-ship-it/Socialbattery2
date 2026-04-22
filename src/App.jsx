import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';

const App = () => {
  const [activeUser, setActiveUser] = useState(localStorage.getItem('social_user') || null);
  const [levels, setLevels] = useState({ Noemy: 50, Lisseth: 50 });

  // 1. Sincronización en tiempo real
  useEffect(() => {
    fetchInitialLevels();

    const channel = supabase
      .channel('social-updates')
      .on('postgres_changes', { 
        event: 'UPDATE', 
        schema: 'public', 
        table: 'social_batteries' 
      }, (payload) => {
        setLevels(prev => ({ 
          ...prev, 
          [payload.new.user_name]: payload.new.level 
        }));
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  const fetchInitialLevels = async () => {
    const { data } = await supabase.from('social_batteries').select('user_name, level');
    if (data) {
      const dbLevels = {};
      data.forEach(item => {
        if (item.user_name === 'Noemy' || item.user_name === 'Lisseth') {
          dbLevels[item.user_name] = item.level;
        }
      });
      setLevels(prev => ({ ...prev, ...dbLevels }));
    }
  };

  // 2. Actualizar nivel al deslizar
  const handleLevelChange = async (userName, newLevel) => {
    if (activeUser !== userName) return; // Solo puedes mover tu propia batería

    const levelInt = parseInt(newLevel);
    setLevels(prev => ({ ...prev, [userName]: levelInt }));

    await supabase
      .from('social_batteries')
      .update({ level: levelInt, updated_at: new Date() })
      .eq('user_name', userName);
  };

  const selectUser = (name) => {
    setActiveUser(name);
    localStorage.setItem('social_user', name);
  };

  // 3. Lógica de colores dinámica
  const getBatteryColor = (level) => {
    if (level <= 20) return 'bg-red-600';
    if (level <= 45) return 'bg-orange-500';
    if (level <= 70) return 'bg-yellow-400';
    return 'bg-green-500';
  };

  const Battery = ({ name, level }) => (
    <div className="flex flex-col items-center w-full mb-16">
      <div className="flex justify-between w-64 mb-3 font-bold text-gray-700">
        <span className="text-lg tracking-tight">{name}</span>
        <span className="text-lg">{level}%</span>
      </div>
      
      <div className="relative flex items-center">
        {/* Cuerpo de la batería */}
        <div className="w-64 h-32 border-4 border-gray-900 rounded-2xl relative overflow-hidden bg-gray-100 shadow-inner">
          <div 
            className={`h-full transition-all duration-200 ease-out ${getBatteryColor(level)}`}
            style={{ width: `${level}%` }}
          />
          
          {/* Slider invisible para deslizar con el dedo */}
          {activeUser === name && (
            <input
              type="range"
              min="0"
              max="100"
              value={level}
              onChange={(e) => handleLevelChange(name, e.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          )}
        </div>
        {/* Punta de la batería */}
        <div className="w-4 h-12 bg-gray-900 rounded-r-lg -ml-0.5"></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col items-center p-8 font-sans select-none">
      <header className="text-center mb-10">
        <h1 className="text-3xl font-black tracking-tighter text-gray-900">BATERÍA SOCIAL</h1>
        <p className="text-gray-400 text-sm mt-1">Desliza para actualizar tu estado</p>
      </header>

      {/* Selector de Usuario */}
      <div className="flex gap-4 mb-14 bg-gray-100 p-1.5 rounded-full">
        {['Noemy', 'Lisseth'].map((name) => (
          <button
            key={name}
            onClick={() => selectUser(name)}
            className={`px-8 py-2.5 rounded-full font-bold transition-all duration-300 ${
              activeUser === name 
                ? 'bg-white text-black shadow-md scale-105' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Área de Baterías */}
      <main className="w-full max-w-xs flex flex-col items-center">
        <Battery name="Noemy" level={levels.Noemy} />
        <Battery name="Lisseth" level={levels.Lisseth} />
      </main>

      <footer className="mt-auto pt-10">
        <div className={`px-4 py-1.5 rounded-full text-xs font-medium border ${
          activeUser ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-gray-200 text-gray-500'
        }`}>
          {activeUser ? `Sesión activa: ${activeUser}` : '⚠️ Selecciona quién eres arriba'}
        </div>
      </footer>
    </div>
  );
};

export default App;
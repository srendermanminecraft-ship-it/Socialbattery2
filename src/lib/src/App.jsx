import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';

const App = () => {
  const [activeUser, setActiveUser] = useState(localStorage.getItem('social_user') || null);
  const [levels, setLevels] = useState({ Manuel: 50, Noah: 50 });

  // Cargar datos iniciales y suscribirse a cambios en tiempo real
  useEffect(() => {
    fetchLevels();

    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'social_batteries' }, (payload) => {
        setLevels(prev => ({ ...prev, [payload.new.user_name]: payload.new.level }));
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  const fetchLevels = async () => {
    const { data } = await supabase.from('social_batteries').select('user_name, level');
    if (data) {
      const newLevels = {};
      data.forEach(item => newLevels[item.user_name] = item.level);
      setLevels(newLevels);
    }
  };

  const handleLevelChange = async (userName, newLevel) => {
    if (activeUser !== userName) return; // Solo puedes cambiar tu propia batería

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

  const getBatteryColor = (level) => {
    if (level <= 25) return 'bg-red-500';
    if (level <= 50) return 'bg-orange-500';
    if (level <= 75) return 'bg-yellow-400';
    return 'bg-green-500';
  };

  const Battery = ({ name, level }) => (
    <div className="flex flex-col items-center w-full mb-12">
      <div className="flex justify-between w-64 mb-2 font-bold text-gray-700 uppercase tracking-wider">
        <span>{name}</span>
        <span>{level}%</span>
      </div>
      
      <div className="relative flex items-center">
        {/* Cuerpo de la batería */}
        <div className="w-64 h-32 border-4 border-black rounded-2xl relative overflow-hidden bg-gray-50 shadow-inner">
          <div 
            className={`h-full transition-all duration-300 ${getBatteryColor(level)}`}
            style={{ width: `${level}%` }}
          />
          
          {/* Slider invisible para el "deslizamiento" */}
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
        <div className="w-4 h-12 bg-black rounded-r-lg -ml-0.5"></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col items-center p-6 font-sans select-none">
      <h1 className="text-2xl font-black mb-8 text-gray-800">BATERÍA SOCIAL</h1>

      {/* Selector de Usuario */}
      <div className="flex gap-4 mb-12">
        {['Manuel', 'Noah'].map((name) => (
          <button
            key={name}
            onClick={() => selectUser(name)}
            className={`px-6 py-2 rounded-full font-bold transition-all ${
              activeUser === name 
                ? 'bg-black text-white scale-105 shadow-lg' 
                : 'bg-gray-200 text-gray-500'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Contenedor de Baterías */}
      <div className="w-full max-w-sm flex flex-col items-center">
        <Battery name="Manuel" level={levels.Manuel} />
        <Battery name="Noah" level={levels.Noah} />
      </div>

      <p className="mt-auto text-xs text-gray-400 text-center">
        {activeUser 
          ? `Controlando como ${activeUser}` 
          : 'Selecciona un usuario para empezar'}
      </p>
    </div>
  );
};

export default App;

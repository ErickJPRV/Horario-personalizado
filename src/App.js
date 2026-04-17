import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from './lib/supabase';
import './App.css';

// SE MUEVE FUERA DEL COMPONENTE PARA ELIMINAR EL WARNING DE DEPENDENCIAS
const bloquesHorasIniciales = [
  "07:30 am - 08:20 am", "08:20 am - 09:10 am", "09:10 am - 10:00 am",
  "10:00 am - 10:50 am", "10:50 am - 11:40 am", "11:40 am - 12:30 pm",
  "12:30 pm - 01:20 pm"
];

function App() {
  const [horario, setHorario] = useState({});
  const [ciclo, setCiclo] = useState(''); // Ciclo seleccionado
  const [listaCiclos, setListaCiclos] = useState([]); // Todos los ciclos en la BD
  const [editando, setEditando] = useState(false);
  
  const [bloquesHoras, setBloquesHoras] = useState(bloquesHorasIniciales);
  const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

  const fetchHorario = useCallback(async () => {
    if (!ciclo || ciclo === 'NUEVO_CICLO_TEMP') return;

    const { data } = await supabase
      .from('schedules')
      .select('schedule_data, hours_config')
      .eq('cycle_name', ciclo)
      .maybeSingle();

    if (data) {
      setHorario(data.schedule_data || {});
      // Si no hay horas guardadas en la BD, usa las iniciales
      setBloquesHoras(data.hours_config || bloquesHorasIniciales);
    }
  }, [ciclo]);
  
  // 1. Cargar la lista de nombres de ciclos disponibles
  const fetchListaCiclos = useCallback(async () => {
    const { data, error } = await supabase
      .from('schedules')
      .select('cycle_name')
      .order('cycle_name', { ascending: true });

    if (!error && data) {
      setListaCiclos(data.map(item => item.cycle_name));
      if (ciclo === '' && data.length > 0) {
        setCiclo(data[0].cycle_name);
      }
    }
  }, [ciclo]);

  useEffect(() => {
    fetchListaCiclos();
  }, [fetchListaCiclos]);

  useEffect(() => {
    fetchHorario();
  }, [fetchHorario]);

  const prepararNuevoCiclo = () => {
    setCiclo('NUEVO_CICLO_TEMP'); 
    setHorario({});
    setBloquesHoras(bloquesHorasIniciales);
    setEditando(true);
  };

  const guardarHorario = async () => {
    const nombreFinal = ciclo === 'NUEVO_CICLO_TEMP' ? "Nuevo Ciclo" : ciclo;
    
    const { error } = await supabase
      .from('schedules')
      .upsert({ 
        cycle_name: nombreFinal, 
        schedule_data: horario,
        hours_config: bloquesHoras 
      }, { onConflict: 'cycle_name' });

    if (error) {
      alert("Error: " + error.message);
    } else {
      alert("¡Horario guardado!");
      setEditando(false);
      setCiclo(nombreFinal);
      fetchListaCiclos(); 
    }
  };

  const handleCellChange = (dia, hora, campo, valor) => {
    const nuevoHorario = { ...horario };
    if (!nuevoHorario[dia]) nuevoHorario[dia] = [];
    const index = nuevoHorario[dia].findIndex(c => c.hora === hora);
    
    if (index !== -1) {
      nuevoHorario[dia][index][campo] = valor;
    } else {
      nuevoHorario[dia].push({ hora, [campo]: valor });
    }
    setHorario(nuevoHorario);
  };

  const handleHoraChange = (index, nuevoValor) => {
    const nuevas = [...bloquesHoras];
    nuevas[index] = nuevoValor;
    setBloquesHoras(nuevas);
  };

  return (
    <div className="container">
      <header className="header-pro">
        <h1>Mis Horarios</h1>
        
        <div className="controls-row">
          {ciclo !== 'NUEVO_CICLO_TEMP' ? (
            <select 
              className="ciclo-select" 
              value={ciclo} 
              onChange={(e) => setCiclo(e.target.value)}
            >
              {listaCiclos.map(c => <option key={c} value={c}>{c}</option>)}
              <option value="" disabled>{listaCiclos.length === 0 ? 'No hay ciclos' : 'Selecciona un ciclo'}</option>
            </select>
          ) : (
            <input 
              className="ciclo-input-edit"
              placeholder="Nombre del nuevo ciclo..."
              autoFocus
              onBlur={(e) => e.target.value && setCiclo(e.target.value)}
            />
          )}

          <div className="button-group">
            <button className="btn-new" onClick={prepararNuevoCiclo}>+ Nuevo Ciclo</button>
            <button className="btn-edit" onClick={() => setEditando(!editando)}>
              {editando ? "Cancelar" : "Modificar"}
            </button>
            {editando && <button className="btn-save" onClick={guardarHorario}>Guardar Cambios</button>}
          </div>
        </div>
      </header>

      <div className="table-wrapper desktop-only">
        <table className="horario-table">
          <thead>
            <tr>
              <th>Horas</th>
              {dias.map(d => <th key={d}>{d}</th>)}
            </tr>
          </thead>
          <tbody>
            {bloquesHoras.map((horaRange, idx) => (
              <tr key={idx}>
                <td className="hora-cell">
                  {editando ? (
                    <input 
                      className="edit-input-hora"
                      value={horaRange} 
                      onChange={(e) => handleHoraChange(idx, e.target.value)}
                    />
                  ) : horaRange}
                </td>
                {dias.map(dia => {
                  const clase = horario[dia]?.find(c => c.hora === horaRange) || {};
                  return (
                    <td key={dia} className="clase-td">
                      {editando ? (
                        <div className="edit-cell-container">
                          <input 
                            placeholder="Curso" 
                            value={clase.curso || ''} 
                            onChange={(e) => handleCellChange(dia, horaRange, 'curso', e.target.value)}
                          />
                          <input 
                            placeholder="Aula" 
                            className="aula-small"
                            value={clase.aula || ''} 
                            onChange={(e) => handleCellChange(dia, horaRange, 'aula', e.target.value)}
                          />
                        </div>
                      ) : (
                        clase.curso && (
                          <div className="clase-card-inner">
                            <span className="curso-name">{clase.curso}</span>
                            <span className="aula-tag">{clase.aula}</span>
                          </div>
                        )
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
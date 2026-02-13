import React, { useState, useEffect, useMemo, useRef } from 'react';

/**
 * HOOPS ACADEMY - PRODUCTION READY (VERCEL FIX)
 */

const BasketballApp = () => {
  // --- 1. STATE & PERSISTENCE ---
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hoopsUserData');
    return saved ? JSON.parse(saved) : {
      name: '', heightFt: 6, heightIn: 0, weightLbs: 180, 
      position: 'Guard', gender: 'Male', xp: 0, level: 1, 
      history: [],
      streak: 0,
      lastWorkoutDate: null,
      completedDrillsToday: [], 
      settings: { darkMode: true, accentColor: '#FF6B00' }
    };
  });

  const [isNewUser, setIsNewUser] = useState(!user.name);
  const [view, setView] = useState('journey'); 
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedDrill, setExpandedDrill] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [activeStage, setActiveStage] = useState(1);

  const today = new Date().toLocaleDateString();

  // --- 2. THE FIXED USEEFFECTS ---
  // This satisfies the "Missing Dependency" error Vercel was throwing
  useEffect(() => {
    if (user.lastWorkoutDate && user.lastWorkoutDate !== today) {
      setUser(prev => ({ ...prev, completedDrillsToday: [] }));
    }
  }, [today, user.lastWorkoutDate]); 

  useEffect(() => {
    localStorage.setItem('hoopsUserData', JSON.stringify(user));
  }, [user]);

  const theme = {
    bg: user.settings.darkMode ? '#0a0a0a' : '#ffffff',
    text: user.settings.darkMode ? '#ffffff' : '#1a1a1a',
    card: user.settings.darkMode ? '#141414' : '#f5f5f5',
    accent: user.settings.accentColor,
    secondary: user.settings.darkMode ? '#222' : '#e0e0e0',
    border: user.settings.darkMode ? '#333' : '#ddd'
  };

  // --- 3. DYNAMIC DRILLS ---
  const stageRoutine = useMemo(() => {
    const isBig = parseInt(user.heightFt) >= 6 || parseInt(user.weightLbs) > 190;
    const warmUp = { id: 'w-1', name: "Form Shooting", sets: 3, reps: "10 Makes", desc: "Elbow in, hold follow-through.", timed: false };

    const pool = {
      1: [
        { id: '1-1', name: "Mikan Drill", sets: 2, reps: "20 Total", desc: "Rhythm and touch.", timed: false },
        { id: '1-2', name: "Pound Dribbles", sets: 2, reps: "30 Sec", desc: "Dribble as hard as possible.", timed: true, seconds: 30 }
      ],
      2: [
        { id: '2-1', name: isBig ? "Drop Steps" : "Crossovers", sets: 3, reps: "12 Reps", desc: "Explosive first step.", timed: false },
        { id: '2-2', name: "Defensive Slides", sets: 3, reps: "45 Sec", desc: "Stay low, chest up.", timed: true, seconds: 45 }
      ],
      3: [
        { id: '3-1', name: "Wing 3s", sets: 5, reps: "5 Makes", desc: "Game speed shooting.", timed: false },
        { id: '3-2', name: "Full Court Sprints", sets: 2, reps: "1 Min", desc: "Conditioning round.", timed: true, seconds: 60 }
      ],
      4: [
        { id: '4-1', name: "Kyrie Finishes", sets: 3, reps: "10 Makes", desc: "Creative glass work.", timed: false },
        { id: '4-2', name: "Wall Sits", sets: 2, reps: "1 Min", desc: "Leg endurance.", timed: true, seconds: 60 }
      ],
      5: [
        { id: '5-1', name: "NBA Range 3s", sets: 4, reps: "10 Makes", desc: "Step back 2ft from line.", timed: false },
        { id: '5-2', name: "Ball Handling Burnout", sets: 1, reps: "2 Min", desc: "Non-stop combo moves.", timed: true, seconds: 120 }
      ]
    };

    return [warmUp, ...(pool[activeStage] || pool[1])];
  }, [activeStage, user.heightFt, user.weightLbs]);

  // --- 4. TIMER COMPONENT ---
  const DrillTimer = ({ duration }) => {
    const [timeLeft, setTimeLeft] = useState(duration);
    const [isActive, setIsActive] = useState(false);
    const timerRef = useRef(null);

    const toggle = () => setIsActive(!isActive);
    const reset = () => {
      setIsActive(false);
      setTimeLeft(duration);
    };

    useEffect(() => {
      if (isActive && timeLeft > 0) {
        timerRef.current = setInterval(() => setTimeLeft(t => t - 1), 1000);
      } else if (timeLeft === 0) {
        clearInterval(timerRef.current);
        setIsActive(false);
      }
      return () => clearInterval(timerRef.current);
    }, [isActive, timeLeft]);

    return (
      <div style={timerBox}>
        <div style={{fontSize: '2rem', fontWeight: '900', color: theme.accent}}>{timeLeft}s</div>
        <div style={{display:'flex', gap:'10px', marginTop:'5px', justifyContent:'center'}}>
          <button className="btn-push" onClick={toggle} style={{...timerBtn, background: isActive ? '#444' : theme.accent}}>
            {isActive ? 'PAUSE' : 'START'}
          </button>
          <button className="btn-push" onClick={reset} style={{...timerBtn, background: '#333'}}>RESET</button>
        </div>
      </div>
    );
  };

  // --- 5. LOGIC ACTIONS ---
  const toggleDrill = (id) => {
    setUser(prev => ({
      ...prev,
      completedDrillsToday: prev.completedDrillsToday.includes(id) 
        ? prev.completedDrillsToday.filter(d => d !== id) 
        : [...prev.completedDrillsToday, id]
    }));
  };

  const finishSession = () => {
    if (user.lastWorkoutDate === today) return;
    const newXP = user.xp + 150;
    setUser(prev => ({
      ...prev,
      xp: newXP,
      level: Math.floor(newXP / 500) + 1,
      lastWorkoutDate: today,
      streak: prev.streak + 1,
      history: [{ date: new Date().toLocaleString(), stage: activeStage, xp: 150 }, ...prev.history]
    }));
    setShowConfetti(true);
    setTimeout(() => { setShowConfetti(false); setView('dashboard'); }, 2500);
  };

  // --- 6. RENDER HELPERS ---
  if (isNewUser) {
    return (
      <div style={{...container, background: theme.bg, color: theme.text}}>
        <h1 style={{textAlign:'center', fontWeight:'900'}}>HOOPS ACADEMY</h1>
        <div style={formWrapper}>
          <input placeholder="Name" style={{...input, borderColor: theme.border}} onChange={e => setUser({...user, name: e.target.value})} />
          <div style={{display:'flex', gap:'10px'}}>
            <input placeholder="Ft" type="number" style={{...input, borderColor: theme.border}} onChange={e => setUser({...user, heightFt: e.target.value})} />
            <input placeholder="In" type="number" style={{...input, borderColor: theme.border}} onChange={e => setUser({...user, heightIn: e.target.value})} />
            <input placeholder="Lbs" type="number" style={{...input, borderColor: theme.border}} onChange={e => setUser({...user, weightLbs: e.target.value})} />
          </div>
          <select style={{...input, borderColor: theme.border}} onChange={e => setUser({...user, position: e.target.value})}>
            <option value="Guard">Guard</option>
            <option value="Forward">Forward</option>
            <option value="Center">Center</option>
          </select>
          <button className="btn-push" style={{...mainBtn, background: theme.accent}} onClick={() => setIsNewUser(false)}>JOIN ACADEMY</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{...container, background: theme.bg, color: theme.text}}>
      <div style={header}>
        <div style={{fontWeight:'900', color: theme.accent}}>🔥 {user.streak} DAY STREAK</div>
        <button onClick={() => setMenuOpen(!menuOpen)} style={burger}>
          <div style={{...bLine, background: theme.text, transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none'}}></div>
          <div style={{...bLine, background: theme.text, opacity: menuOpen ? 0 : 1}}></div>
          <div style={{...bLine, background: theme.text, transform: menuOpen ? 'rotate(-45deg) translate(7px, -8px)' : 'none'}}></div>
        </button>
      </div>

      <div style={{...menu, background: theme.card, maxHeight: menuOpen ? '300px' : '0', opacity: menuOpen ? 1 : 0}}>
         {['dashboard', 'journey', 'records', 'settings'].map(v => (
           <p key={v} className="menu-item" onClick={() => {setView(v); setMenuOpen(false)}}>{v.toUpperCase()}</p>
         ))}
      </div>

      {view === 'dashboard' && (
        <div className="fade-in" style={{marginTop:'60px'}}>
          <div style={{...card, background: theme.card}}>
            <h2 style={{margin:0}}>{user.name}</h2>
            <p style={{fontSize:'0.8rem', opacity:0.5}}>STAGE {user.level} PRO</p>
            <div style={xpBg}><div style={{...xpBar, width: `${(user.xp % 500) / 5}%`, background: theme.accent}} /></div>
            <p style={{fontSize:'0.7rem', textAlign:'right', marginTop:'10px'}}>{500 - (user.xp % 500)} XP TO NEXT STAGE</p>
          </div>
        </div>
      )}

      {view === 'journey' && (
        <div className="fade-in" style={{marginTop:'60px', textAlign:'center'}}>
          <h3 style={{letterSpacing:'2px'}}>JOURNEY PATH</h3>
          <div style={pathGrid}>
            {[1, 2, 3, 4, 5].map(s => (
              <button key={s} className="btn-push"
                onClick={() => {setActiveStage(s); setView('workout')}}
                disabled={user.level < s}
                style={{...stageBtn, background: user.level >= s ? theme.accent : theme.secondary, opacity: user.level >= s ? 1 : 0.4}}>
                {user.level < s ? '🔒' : `S${s}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {view === 'workout' && (
        <div className="fade-in" style={{marginTop:'60px', paddingBottom:'120px'}}>
          <h2 style={{textAlign:'center', color: theme.accent}}>STAGE {activeStage}</h2>
          {stageRoutine.map(drill => {
            const isDone = user.completedDrillsToday.includes(drill.id);
            const isOpen = expandedDrill === drill.id;
            return (
              <div key={drill.id} style={{...drillBox, background: theme.card}}>
                <div style={drillHead} onClick={() => setExpandedDrill(isOpen ? null : drill.id)}>
                  <div style={{position:'relative'}}>
                    <span style={{fontWeight:'bold', opacity: isDone ? 0.3 : 1}}>{drill.name}</span>
                    <div className={isDone ? "strike" : "strike-off"} style={{background: theme.accent}} />
                  </div>
                  <span style={badge}>{drill.reps}</span>
                </div>
                <div style={{...expandArea, gridTemplateRows: isOpen ? '1fr' : '0fr'}}>
                  <div style={{overflow:'hidden'}}>
                    <p style={{fontSize:'0.9rem', margin:'15px 0', opacity:0.7}}>{drill.desc}</p>
                    {drill.timed && <DrillTimer duration={drill.seconds} />}
                    <button className="btn-push" onClick={() => toggleDrill(drill.id)}
                      style={{...mainBtn, background: isDone ? theme.secondary : theme.accent, padding:'10px', fontSize:'0.8rem'}}>
                      {isDone ? 'COMPLETED' : 'MARK DONE'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          <div style={footer}>
             <button className="btn-push"
              disabled={user.completedDrillsToday.length !== stageRoutine.length || user.lastWorkoutDate === today}
              onClick={finishSession}
              style={{...mainBtn, background: user.completedDrillsToday.length === stageRoutine.length && user.lastWorkoutDate !== today ? theme.accent : '#222'}}>
              {user.lastWorkoutDate === today ? "SESSION COMPLETED TODAY" : "FINISH WORKOUT"}
            </button>
          </div>
        </div>
      )}

      {view === 'records' && (
        <div className="fade-in" style={{marginTop:'60px'}}>
          <h3 style={{borderBottom:`1px solid ${theme.border}`, paddingBottom:'10px'}}>HISTORY</h3>
          {user.history.map((h, i) => (
            <div key={i} style={{...card, background: theme.card, marginBottom:'10px', display:'flex', justifyContent:'space-between'}}>
              <span>STAGE {h.stage}</span>
              <span style={{opacity:0.5, fontSize:'0.7rem'}}>{h.date.split(',')[0]}</span>
            </div>
          ))}
        </div>
      )}

      {view === 'settings' && (
        <div className="fade-in" style={{marginTop:'60px'}}>
          <h3>SETTINGS</h3>
          <button className="btn-push" style={{...mainBtn, background: theme.secondary, color: theme.text}} 
            onClick={() => setUser({...user, settings: {...user.settings, darkMode: !user.settings.darkMode}})}>
            {user.settings.darkMode ? 'LIGHT' : 'DARK'} MODE
          </button>
          <button className="btn-push" style={{...mainBtn, background:'#b71c1c', marginTop:'60px'}} 
            onClick={() => {if(window.confirm("Delete everything?")) {localStorage.clear(); window.location.reload();}}}>
            RESET PROGRESS
          </button>
        </div>
      )}

      {showConfetti && (
        <div style={overlay}>
          <div className="bounce" style={{...card, background: theme.card, textAlign:'center', padding: '50px 20px'}}>
            <h1 style={{fontSize:'4rem', margin:0}}>🏀</h1>
            <h2 style={{letterSpacing:'4px'}}>SWISH!</h2>
            <p>150 XP rewarded.</p>
          </div>
        </div>
      )}

      <style>{`
        .fade-in { animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .bounce { animation: bounce 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        @keyframes bounce { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .btn-push:active { transform: scale(0.95); }
        .btn-push { transition: transform 0.1s ease; }
        .strike { position: absolute; top: 50%; left: 0; height: 2px; width: 100%; transform: translateY(-50%); animation: strike 0.4s ease-out forwards; }
        .strike-off { position: absolute; top: 50%; left: 0; height: 2px; width: 0%; transform: translateY(-50%); }
        @keyframes strike { from { width: 0; } to { width: 100%; } }
        .menu-item { padding: 18px; border-bottom: 1px solid rgba(255,255,255,0.05); cursor: pointer; font-weight: 900; font-size: 0.8rem; }
      `}</style>
    </div>
  );
};

// --- STYLES ---
const container = { padding: '20px', maxWidth: '400px', margin: '0 auto', minHeight: '100vh', position: 'relative', fontFamily: 'monospace' };
const header = { position: 'fixed', top: 0, left: 0, right: 0, height: '60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px', zIndex: 100, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)' };
const burger = { background: 'none', border: 'none', width: '25px', height: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer' };
const bLine = { width: '100%', height: '2px', transition: '0.3s' };
const menu = { position: 'fixed', top: '60px', right: '20px', width: '200px', borderRadius: '15px', overflow: 'hidden', transition: '0.3s', zIndex: 90, boxShadow: '0 20px 50px rgba(0,0,0,0.5)' };
const card = { padding: '20px', borderRadius: '20px' };
const xpBg = { width: '100%', height: '8px', background: '#222', borderRadius: '4px', overflow: 'hidden', marginTop:'15px' };
const xpBar = { height: '100%', transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)' };
const input = { width: '100%', padding: '15px', marginBottom: '12px', borderRadius: '12px', border: '1px solid', background: 'transparent', color: 'inherit', boxSizing: 'border-box', fontFamily: 'monospace' };
const mainBtn = { width: '100%', borderRadius: '12px', border: 'none', fontWeight: '900', cursor: 'pointer', color: 'white' };
const pathGrid = { display:'flex', flexDirection:'column', alignItems:'center', gap:'20px', padding:'40px 0' };
const stageBtn = { width:'100px', height:'100px', borderRadius:'50%', border:'none', color:'white', fontWeight:'900', cursor:'pointer' };
const drillBox = { padding:'5px 20px', borderRadius:'18px', marginBottom:'12px' };
const drillHead = { display:'flex', justifyContent:'space-between', alignItems:'center', minHeight:'65px', cursor:'pointer' };
const badge = { fontSize:'0.7rem', background:'rgba(255,255,255,0.1)', padding:'5px 10px', borderRadius:'8px' };
const expandArea = { display:'grid', transition:'grid-template-rows 0.3s ease-out' };
const footer = { position:'fixed', bottom:'20px', left:'20px', right:'20px', maxWidth:'360px', margin:'0 auto' };
const overlay = { position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.9)', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px', zIndex:1000 };
const formWrapper = { marginTop:'50px' };
const timerBox = { background:'rgba(0,0,0,0.3)', padding:'15px', borderRadius:'12px', textAlign:'center', marginBottom:'15px' };
const timerBtn = { border:'none', padding:'8px 15px', borderRadius:'6px', color:'white', fontWeight:'bold', cursor:'pointer', fontSize:'0.7rem' };

export default BasketballApp;
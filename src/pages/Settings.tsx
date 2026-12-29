import { useState, useRef } from 'react';
import { useAppStore } from '../data/store';
import { RefreshCw, Plus, Trash2, Download, Upload, User, Utensils, CheckSquare, Database, AlertTriangle, Camera } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useAuthStore } from '../lib/auth';
import { DEFAULT_PROFILE_AVATAR } from '../lib/thumbnails';
import type { Task } from '../data/types';

export const Settings = () => {
  const { settings, updateSettings, resetData, tasks, addTask, deleteTask } = useAppStore();

  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<Task['category']>('fitness');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const { signOut, user } = useAuthStore();
  const { updateProfileInfo, displayName, username, avatarUrl } = useAppStore();
  const profileAvatar = avatarUrl || DEFAULT_PROFILE_AVATAR;

  const handleProfileChange = (field: string, value: string) => {
    updateProfileInfo({ [field]: value });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = Math.max(0, (img.height - minSide) / 4);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        updateProfileInfo({ avatarUrl: canvas.toDataURL('image/jpeg', 0.9) });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleChange = (field: keyof typeof settings, value: any) => {
    updateSettings({ [field]: value });
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all your progress data? This cannot be undone.")) {
      resetData();
    }
  };

  const handleAddTask = () => {
    if (!newTaskName.trim()) return;
    addTask({
      id: uuidv4(),
      name: newTaskName,
      category: newTaskCategory,
      frequency: 'daily'
    });
    setNewTaskName('');
  };

  const handleExport = () => {
    const data = localStorage.getItem('winter-arc-storage');
    if (data) {
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `winter_arc_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          JSON.parse(content); // validate JSON
          localStorage.setItem('winter-arc-storage', content);
          alert('Backup restored successfully. The application will now reload.');
          window.location.reload();
        } catch (err) {
          alert("Invalid backup file.");
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="pb-24 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-3xl font-black tracking-tight text-white uppercase">SETTINGS</h1>
        <p className="text-primary font-bold tracking-widest text-sm mt-1 uppercase">SYSTEM CONFIGURATION</p>
      </div>

      <div className="space-y-6">
        
        {user && (
          <div className="card space-y-4">
            <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase mb-4">ACCOUNT</h2>
            <div className="p-4 apple-glass-tile rounded-2xl">
              <p className="text-sm font-medium text-white mb-1">Email Address</p>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
            <button 
              onClick={() => signOut()}
              className="w-full btn-secondary py-3 font-bold uppercase tracking-wider"
            >
              Sign Out
            </button>
          </div>
        )}

        <div className="card space-y-4">
          <h2 className="text-xs font-bold tracking-[0.2em] text-slate-300 uppercase mb-4 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-xl bg-amber-400/15 border border-amber-400/25 flex items-center justify-center text-amber-300">
              <User className="w-3.5 h-3.5" />
            </span>
            PROFILE & GOALS
          </h2>

          <div className="flex flex-wrap items-center justify-between gap-4 p-4 apple-glass-tile rounded-2xl mb-4">
            <div className="flex items-center gap-4">
              <img
                src={profileAvatar}
                alt={displayName || 'Musaveer'}
                className="w-16 h-16 rounded-2xl object-cover border border-amber-300/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_20px_rgba(0,0,0,0.4)] flex-shrink-0"
              />
              <div>
                <p className="text-base font-black text-white uppercase tracking-tight">{displayName || 'Musaveer'}</p>
                <p className="text-xs font-semibold text-slate-400">@{username || 'musaveer'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="apple-pill px-3.5 py-2 text-xs font-bold text-amber-300 hover:text-white uppercase tracking-wider inline-flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" /> Change Photo
              </button>
              {avatarUrl && avatarUrl !== DEFAULT_PROFILE_AVATAR && (
                <button
                  type="button"
                  onClick={() => updateProfileInfo({ avatarUrl: DEFAULT_PROFILE_AVATAR })}
                  className="apple-pill px-3 py-2 text-xs font-bold text-slate-300 hover:text-white uppercase tracking-wider"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Display Name</label>
              <input 
                type="text" 
                value={displayName || ''} 
                onChange={(e) => handleProfileChange('displayName', e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full apple-input p-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Username</label>
              <input 
                type="text" 
                value={username || ''} 
                onChange={(e) => handleProfileChange('username', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                placeholder="johndoe"
                className="w-full apple-input p-2.5"
              />
            </div>
          </div>
          
          <div className="mb-4">
            <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Personal Goal</label>
            <input 
              type="text" 
              value={settings.goal || ''} 
              onChange={(e) => handleChange('goal', e.target.value)}
              placeholder="e.g., Build muscle + achieve an aesthetic athletic physique"
              className="w-full apple-input p-2.5"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Starting Weight (kg)</label>
              <input 
                type="number" 
                value={settings.startingWeight} 
                onChange={(e) => handleChange('startingWeight', Number(e.target.value))}
                className="w-full apple-input p-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Height (cm)</label>
              <input 
                type="number" 
                value={settings.height} 
                onChange={(e) => handleChange('height', Number(e.target.value))}
                className="w-full apple-input p-2.5"
              />
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <h2 className="text-xs font-bold tracking-[0.2em] text-slate-300 uppercase mb-4 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-xl bg-emerald-400/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300">
              <Utensils className="w-3.5 h-3.5" />
            </span>
            NUTRITION TARGETS
          </h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Calories (kcal)</label>
              <input 
                type="number" 
                value={settings.targetCalories} 
                onChange={(e) => handleChange('targetCalories', Number(e.target.value))}
                className="w-full apple-input p-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Protein (g)</label>
              <input 
                type="number" 
                value={settings.targetProtein} 
                onChange={(e) => handleChange('targetProtein', Number(e.target.value))}
                className="w-full apple-input p-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Carbs (g)</label>
              <input 
                type="number" 
                value={settings.targetCarbs} 
                onChange={(e) => handleChange('targetCarbs', Number(e.target.value))}
                className="w-full apple-input p-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Fat (g)</label>
              <input 
                type="number" 
                value={settings.targetFat} 
                onChange={(e) => handleChange('targetFat', Number(e.target.value))}
                className="w-full apple-input p-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Water (ml)</label>
              <input 
                type="number" 
                value={settings.targetWater} 
                onChange={(e) => handleChange('targetWater', Number(e.target.value))}
                className="w-full apple-input p-2.5"
              />
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <h2 className="text-xs font-bold tracking-[0.2em] text-slate-300 uppercase mb-4 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-xl bg-sky-400/15 border border-sky-400/25 flex items-center justify-center text-sky-300">
              <CheckSquare className="w-3.5 h-3.5" />
            </span>
            TASK MANAGEMENT
          </h2>
          
          <div className="flex space-x-2 mb-4">
            <input 
              type="text" 
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              placeholder="New Task Name"
              className="flex-1 apple-input p-2.5"
            />
            <select 
              value={newTaskCategory}
              onChange={(e) => setNewTaskCategory(e.target.value as any)}
              className="apple-input p-2.5"
            >
              <option value="fitness" className="bg-slate-900">Fitness</option>
              <option value="nutrition" className="bg-slate-900">Nutrition</option>
              <option value="recovery" className="bg-slate-900">Recovery</option>
              <option value="grooming" className="bg-slate-900">Grooming</option>
            </select>
            <button onClick={handleAddTask} className="btn-primary flex items-center space-x-2">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
            {tasks.map(task => (
              <div key={task.id} className="flex justify-between items-center apple-glass-tile p-3.5 rounded-2xl hover:border-white/20 transition-colors">
                <div>
                  <div className="font-bold text-white text-sm">{task.name}</div>
                  <div className="text-[10px] text-amber-400 uppercase font-bold tracking-widest mt-0.5">{task.category}</div>
                </div>
                <button 
                  onClick={() => {
                    if(window.confirm(`Delete task "${task.name}"?`)) {
                      deleteTask(task.id);
                    }
                  }}
                  className="text-slate-400 hover:text-rose-400 transition-colors p-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
        
        <div className="card space-y-4">
          <h2 className="text-xs font-bold tracking-[0.2em] text-slate-300 uppercase mb-4 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-xl bg-indigo-400/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300">
              <Database className="w-3.5 h-3.5" />
            </span>
            DATA MANAGEMENT
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={handleExport} className="flex-1 btn-secondary flex items-center justify-center space-x-2 py-3">
              <Download className="w-4 h-4" />
              <span>EXPORT DATA (JSON)</span>
            </button>
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImport}
            />
            <button onClick={() => fileInputRef.current?.click()} className="flex-1 btn-secondary flex items-center justify-center space-x-2 py-3">
              <Upload className="w-4 h-4" />
              <span>IMPORT DATA</span>
            </button>
          </div>
        </div>

        <div className="card space-y-4 border-rose-500/25 bg-rose-500/[0.04]">
          <h2 className="text-xs font-bold tracking-[0.2em] text-rose-400 uppercase mb-2 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-xl bg-rose-500/15 border border-rose-400/25 flex items-center justify-center text-rose-300">
              <AlertTriangle className="w-3.5 h-3.5" />
            </span>
            DANGER ZONE
          </h2>
          <p className="text-sm text-slate-400 mb-4">Resetting your data will erase all workouts, runs, and daily task progress.</p>
          <button onClick={handleReset} className="w-full bg-rose-500/15 text-rose-300 border border-rose-400/25 py-3 rounded-2xl font-bold flex items-center justify-center space-x-2 hover:bg-rose-500/25 backdrop-blur-xl transition-all">
            <RefreshCw className="w-4 h-4" />
            <span>RESET ALL DATA</span>
          </button>
        </div>

      </div>
    </div>
  );
};

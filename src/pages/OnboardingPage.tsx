import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../lib/auth';
import { useAppStore } from '../data/store';
import { Activity, User, Target, ChevronRight, Loader2 } from 'lucide-react';
import { getUserTimezone } from '../lib/dateUtils';

export const OnboardingPage = () => {
  const { user } = useAuthStore();
  const { isOnboarded, updateProfileInfo } = useAppStore();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [fitnessGoal, setFitnessGoal] = useState('Build Muscle');
  const [activityLevel, setActivityLevel] = useState('Intermediate');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOnboarded && user) {
      navigate(`/profile/${user.id}/today`);
    }
  }, [isOnboarded, user, navigate]);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate a brief save delay for UX
    setTimeout(() => {
      updateProfileInfo({
        isOnboarded: true,
        displayName,
        username,
        fitnessGoal,
        activityLevel,
        timezone: getUserTimezone()
      });
      setLoading(false);
      navigate(`/profile/${user?.id || 'musaveer'}/today`);
    }, 800);
  };

  if (isOnboarded) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md apple-glass-elevated p-8 rounded-3xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl apple-glass flex items-center justify-center mx-auto mb-4">
            <Activity className="w-6 h-6 text-amber-400" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white uppercase">
            Create Your Identity
          </h1>
          <p className="text-xs font-bold tracking-widest text-slate-400 uppercase mt-2">
            Step {step} of 2
          </p>
        </div>

        <form onSubmit={step === 2 ? handleComplete : (e) => { e.preventDefault(); setStep(2); }} className="space-y-6">
          
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Display Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="text" 
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required
                    className="w-full apple-input py-3 pl-11 pr-4"
                    placeholder="e.g. John Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Username
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">@</span>
                  <input 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    required
                    maxLength={20}
                    className="w-full apple-input py-3 pl-10 pr-4"
                    placeholder="johndoe"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Letters, numbers, and underscores only.</p>
              </div>

              <button 
                type="submit" 
                className="w-full btn-primary uppercase tracking-wider py-3 flex items-center justify-center"
              >
                Continue <ChevronRight className="w-5 h-5 ml-1" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Primary Goal
                </label>
                <div className="relative">
                  <Target className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <select
                    value={fitnessGoal}
                    onChange={(e) => setFitnessGoal(e.target.value)}
                    className="w-full apple-input py-3 pl-11 pr-4 appearance-none"
                  >
                    <option value="Build Muscle" className="bg-slate-900">Build Muscle</option>
                    <option value="Lose Fat" className="bg-slate-900">Lose Fat</option>
                    <option value="Improve Fitness" className="bg-slate-900">Improve Fitness</option>
                    <option value="Improve Strength" className="bg-slate-900">Improve Strength</option>
                    <option value="Improve Endurance" className="bg-slate-900">Improve Endurance</option>
                    <option value="Maintain Fitness" className="bg-slate-900">Maintain Fitness</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Activity Level
                </label>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value)}
                  className="w-full apple-input py-3 px-4 appearance-none"
                >
                  <option value="Beginner" className="bg-slate-900">Beginner (Just starting out)</option>
                  <option value="Intermediate" className="bg-slate-900">Intermediate (1-2 years training)</option>
                  <option value="Advanced" className="bg-slate-900">Advanced (3+ years training)</option>
                </select>
              </div>

              <div className="flex space-x-3">
                <button 
                  type="button" 
                  onClick={() => setStep(1)}
                  className="w-1/3 btn-secondary uppercase tracking-wider py-3"
                >
                  Back
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-2/3 btn-primary uppercase tracking-wider py-3 flex items-center justify-center disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Complete Setup'}
                </button>
              </div>
            </div>
          )}

        </form>
      </div>
    </div>
  );
};

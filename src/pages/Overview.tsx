import { useState } from 'react';
import { DashboardHero } from '../components/dashboard/DashboardHero';
import { TodayScore, TodayChecklist } from '../components/dashboard/TodayComponents';
import { useAppStore } from '../data/store';
import { getTodayStr } from '../lib/dateUtils';
import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import LiquidDrag from '../components/ui/LiquidDrag';
import type { LiquidDragItem } from '../components/ui/LiquidDrag';

interface PillarSlide extends LiquidDragItem {
  route: string;
  subtitle: string;
}

const PILLAR_SLIDES: PillarSlide[] = [
  {
    title: 'Workout',
    image: '/liquid-drag/workout.png',
    background: '#19140e',
    color: '#fde68a',
    imageScale: 1.08,
    alt: 'Strength & progressive overload log',
    route: 'workout',
    subtitle: 'Strength & resistance training',
  },
  {
    title: 'Running',
    image: '/liquid-drag/running.png',
    background: '#0d192b',
    color: '#bae6fd',
    imageScale: 1.06,
    alt: 'Pace, distance & conditioning',
    route: 'running',
    subtitle: 'Cardio pace & distance log',
  },
  {
    title: 'Nutrition',
    image: '/liquid-drag/nutrition.png',
    background: '#0d1f1a',
    color: '#a7f3d0',
    imageScale: 1.06,
    alt: 'Daily calories & macronutrients',
    route: 'nutrition',
    subtitle: 'Calories, protein & macros',
  },
  {
    title: 'Hydration',
    image: '/liquid-drag/water.png',
    background: '#0b1c2e',
    color: '#7dd3fc',
    imageScale: 1.08,
    alt: 'Daily water intake tracker',
    route: 'water',
    subtitle: 'Fluid intake & targets',
  },
  {
    title: 'Recovery',
    image: '/liquid-drag/recovery.png',
    background: '#14132a',
    color: '#c7d2fe',
    imageScale: 1.06,
    alt: 'Sleep session & energy log',
    route: 'recovery',
    subtitle: 'Restorative sleep & mood',
  },
  {
    title: 'Skincare',
    image: '/liquid-drag/skincare.png',
    background: '#1f1225',
    color: '#fbcfe8',
    imageScale: 1.06,
    alt: 'Morning & evening dermatology routine',
    route: 'skincare',
    subtitle: 'AM / PM routine checklist',
  },
];

export const Overview = () => {
  const { settings, nutrition, workouts, sleep, currentProfileId } = useAppStore();
  const { profileId } = useParams<{ profileId: string }>();
  const activeId = profileId || currentProfileId || 'musaveer';
  const today = getTodayStr();
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const activePillar = PILLAR_SLIDES[activePillarIndex] || PILLAR_SLIDES[0];

  const todayNut = nutrition[today] || { calories: 0, protein: 0, water: 0 };
  const todayWorkout = workouts.find(w => w.date === today);
  const completedSets = todayWorkout
    ? todayWorkout.exercises.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0) +
      (todayWorkout.bodyweightExercises?.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0) || 0)
    : 0;
  const todaySleep = sleep[today];

  const calPct = Math.min(100, Math.round((todayNut.calories / (settings.targetCalories || 1)) * 100));
  const waterPct = Math.min(100, Math.round((todayNut.water / (settings.targetWater || 1)) * 100));

  return (
    <div className="pb-12 animate-fade-in space-y-6">
      <DashboardHero />

      {/* Interactive Liquid Glass Pillar Switcher */}
      <div className="card p-4 md:p-5 space-y-4 animate-slide-up" style={{ animationDelay: '0.03s' }}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/25 flex items-center justify-center">
              <img src="/images/3d/sparkles.png" alt="" className="w-5 h-5 object-contain" />
            </span>
            <div>
              <h2 className="text-xs font-bold tracking-[0.2em] text-slate-300 uppercase">INTERACTIVE PILLARS</h2>
              <p className="text-[11px] text-slate-400 font-medium">Drag horizontally or use arrows to explore</p>
            </div>
          </div>

          <Link
            to={`/profile/${activeId}/${activePillar.route}`}
            className="apple-pill px-4 py-2 text-xs font-bold text-amber-300 hover:text-white uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            Open {activePillar.title} <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="w-full rounded-2xl overflow-hidden border border-white/[0.15] shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
          <LiquidDrag
            items={PILLAR_SLIDES}
            initialIndex={0}
            duration={0.85}
            dragSensitivity={1}
            distortion={1}
            dispersion={1}
            shine={1}
            titleSize={0.95}
            imageSize={0.92}
            rotateImages={false}
            fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter, sans-serif"
            fontWeight={700}
            maxDpr={2}
            draggable
            keyboard
            showArrows
            loop
            onIndexChange={setActivePillarIndex}
            ariaLabel="Personal tracker pillars carousel"
          />
        </div>

        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-slate-400">{activePillar.subtitle}</span>
          <div className="flex items-center gap-1.5">
            {PILLAR_SLIDES.map((slide, idx) => (
              <span
                key={slide.route}
                className={
                  idx === activePillarIndex
                    ? 'h-1.5 w-6 rounded-full bg-amber-400 transition-all duration-300'
                    : 'h-1.5 w-1.5 rounded-full bg-white/20 transition-all duration-300'
                }
              />
            ))}
          </div>
        </div>
      </div>

      {/* Apple Bento Quick Telemetry */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <Link
          to={`/profile/${activeId}/nutrition`}
          className="apple-glass rounded-3xl p-4 hover:bg-white/[0.08] hover:border-white/[0.22] transition-all group relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-400/25 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
              <img src="/images/3d/salad.png" alt="" className="w-7 h-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </div>
          <p className="text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase">Nutrition</p>
          <p className="text-xl font-black text-white tabular-nums mt-0.5">{todayNut.calories} <span className="text-xs font-semibold text-slate-400">kcal</span></p>
          <div className="h-1.5 w-full bg-white/[0.07] rounded-full overflow-hidden mt-3">
            <div className="h-full bg-gradient-to-r from-amber-300 to-amber-500 rounded-full transition-all duration-500" style={{ width: `${calPct}%` }} />
          </div>
        </Link>

        <Link
          to={`/profile/${activeId}/water`}
          className="apple-glass rounded-3xl p-4 hover:bg-white/[0.08] hover:border-white/[0.22] transition-all group relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-400/15 border border-sky-400/25 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
              <img src="/images/3d/droplet.png" alt="" className="w-7 h-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </div>
          <p className="text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase">Hydration</p>
          <p className="text-xl font-black text-white tabular-nums mt-0.5">{todayNut.water} <span className="text-xs font-semibold text-slate-400">ml</span></p>
          <div className="h-1.5 w-full bg-white/[0.07] rounded-full overflow-hidden mt-3">
            <div className="h-full bg-gradient-to-r from-sky-300 to-blue-500 rounded-full transition-all duration-500" style={{ width: `${waterPct}%` }} />
          </div>
        </Link>

        <Link
          to={`/profile/${activeId}/workout`}
          className="apple-glass rounded-3xl p-4 hover:bg-white/[0.08] hover:border-white/[0.22] transition-all group relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-400/15 border border-emerald-400/25 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
              <img src="/images/3d/weights.png" alt="" className="w-7 h-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </div>
          <p className="text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase">Workout</p>
          <p className="text-xl font-black text-white tabular-nums mt-0.5">
            {completedSets > 0 ? `${completedSets} sets` : 'Ready'}
          </p>
          <p className="text-[11px] text-slate-400 font-medium truncate mt-2">
            {todayWorkout ? todayWorkout.name : 'Tap to log session'}
          </p>
        </Link>

        <Link
          to={`/profile/${activeId}/recovery`}
          className="apple-glass rounded-3xl p-4 hover:bg-white/[0.08] hover:border-white/[0.22] transition-all group relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-400/15 border border-indigo-400/25 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
              <img src="/images/3d/moon.png" alt="" className="w-7 h-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </div>
          <p className="text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase">Recovery</p>
          <p className="text-xl font-black text-white tabular-nums mt-0.5">
            {todaySleep?.hours ? `${Number(todaySleep.hours).toFixed(1)}h` : todaySleep?.status === 'SLEEPING' ? 'Sleeping' : '—'}
          </p>
          <p className="text-[11px] text-slate-400 font-medium truncate mt-2">
            Target {settings.targetSleepMin}–{settings.targetSleepMax}h
          </p>
        </Link>
      </div>

      <TodayScore />
      <TodayChecklist />
    </div>
  );
};

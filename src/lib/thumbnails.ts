/**
 * Centralized mapping from domain items (tasks, exercises, skincare steps,
 * run types, and body measurements) to local 3D miniature PNG assets under
 * `/images/3d/` so iterative lists stay visually cohesive without duplication.
 */

export const DEFAULT_PROFILE_AVATAR = '/images/musaveer-profile.jpg';

export function getTaskThumbnail(name: string, category?: string): string {
  const n = name.toLowerCase();

  if (n.includes('egg')) return '/images/3d/egg.png';
  if (n.includes('protein') || n.includes('chicken')) return '/images/3d/chicken.png';
  if (n.includes('calorie') || n.includes('kcal') || n.includes('food') || n.includes('meal')) {
    return '/images/3d/salad.png';
  }
  if (n.includes('water') || n.includes('hydrat')) return '/images/3d/droplet.png';
  if (n.includes('step') || n.includes('walk')) return '/images/3d/footprints.png';
  if (n.includes('run') || n.includes('jog') || n.includes('cardio')) return '/images/3d/shoe.png';
  if (n.includes('workout') || n.includes('gym') || n.includes('lift') || n.includes('strength')) {
    return '/images/3d/weights.png';
  }
  if (n.includes('morning') && n.includes('skin')) return '/images/3d/sunrise.png';
  if ((n.includes('night') || n.includes('evening')) && n.includes('skin')) return '/images/3d/moon.png';
  if (n.includes('skin') || n.includes('face') || n.includes('moistur') || n.includes('serum')) {
    return '/images/3d/lotion.png';
  }
  if (n.includes('hair') || n.includes('shampoo')) return '/images/3d/haircut.png';
  if (n.includes('sleep') || n.includes('bed') || n.includes('rest')) return '/images/3d/bed.png';
  if (n.includes('meditat') || n.includes('mind') || n.includes('breath')) return '/images/3d/lotus.png';

  switch (category) {
    case 'workout':
      return '/images/3d/weights.png';
    case 'nutrition':
      return '/images/3d/salad.png';
    case 'water':
      return '/images/3d/droplet.png';
    case 'skincare':
      return '/images/3d/lotion.png';
    case 'sleep':
      return '/images/3d/bed.png';
    case 'steps':
      return '/images/3d/footprints.png';
    default:
      return '/images/3d/sparkles.png';
  }
}

export function getExerciseThumbnail(name: string): string {
  const n = name.toLowerCase();

  if (n.includes('run') || n.includes('sprint') || n.includes('jog') || n.includes('treadmill')) {
    return '/images/3d/shoe.png';
  }
  if (n.includes('squat') || n.includes('leg') || n.includes('lunge') || n.includes('calf') || n.includes('deadlift')) {
    return '/images/3d/runner.png';
  }
  if (
    n.includes('pushup') ||
    n.includes('pullup') ||
    n.includes('curl') ||
    n.includes('bicep') ||
    n.includes('tricep') ||
    n.includes('dip') ||
    n.includes('chin') ||
    n.includes('arm')
  ) {
    return '/images/3d/biceps.png';
  }

  return '/images/3d/weights.png';
}

export function getSkincareThumbnail(name: string): string {
  const n = name.toLowerCase();

  if (n.includes('cleanser') || n.includes('wash') || n.includes('soap')) return '/images/3d/soap.png';
  if (n.includes('sunscreen') || n.includes('spf')) return '/images/3d/sun.png';
  if (n.includes('retinol') || n.includes('night') || n.includes('pm')) return '/images/3d/moon.png';
  if (n.includes('serum') || n.includes('niacinamide') || n.includes('vitamin') || n.includes('acid')) {
    return '/images/3d/droplet.png';
  }
  if (n.includes('moistur') || n.includes('cream') || n.includes('lotion')) return '/images/3d/lotion.png';

  return '/images/3d/sparkles.png';
}

export function getRunTypeThumbnail(runType: string): string {
  switch (runType.toLowerCase()) {
    case 'base':
    case 'base run':
      return '/images/3d/runner.png';
    case 'intervals':
    case 'tempo':
    case 'speed':
      return '/images/3d/fire.png';
    case 'long':
    case 'long run':
      return '/images/3d/shoe.png';
    case 'recovery':
    case 'recovery run':
      return '/images/3d/walker.png';
    default:
      return '/images/3d/shoe.png';
  }
}

export function getMeasurementThumbnail(key: string): string {
  return key.toLowerCase() === 'weight' ? '/images/3d/scale.png' : '/images/3d/ruler.png';
}


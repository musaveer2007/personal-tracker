import { buildFitnessContext } from './contextBuilder';
import type { AIContextCategory, AIFitnessContext } from './contextBuilder';
import { EntitlementService } from '../entitlements';

export interface AIResponse {
  content: string;
  confidence?: 'HIGH_CONTEXT' | 'PARTIAL_CONTEXT' | 'INSUFFICIENT_CONTEXT';
  suggestedActions?: { label: string; action: string }[];
}

export interface AIProvider {
  generateDailyBriefing(context: AIFitnessContext): Promise<AIResponse>;
  generateResponse(prompt: string, context: AIFitnessContext): Promise<AIResponse>;
}

export class EdgeFunctionAIProvider implements AIProvider {
  async generateDailyBriefing(context: AIFitnessContext): Promise<AIResponse> {
    const streak = context.gamification?.streak || 0;
    const name = context.identity.username || 'Athlete';
    const goal = context.identity.goal || 'Hypertrophy & Discipline';

    return {
      content: `Good morning, ${name.charAt(0).toUpperCase() + name.slice(1)}.\n\nYou are holding a strong ${streak}-day consistency streak for your goal: "${goal}".\n\n🎯 Today's Directives:\n1. 🏋️ Lift with full intensity: complete your scheduled split.\n2. 🥗 Fuel recovery: hit your daily protein goal early.\n3. 💧 Hydrate: stay disciplined on your water target.\n4. 🌙 Sleep by 10:30 PM: recovery is where muscle grows.`,
      confidence: 'HIGH_CONTEXT'
    };
  }

  async generateResponse(prompt: string, context: AIFitnessContext): Promise<AIResponse> {
    const p = prompt.toLowerCase();
    const streak = context.gamification?.streak || 0;
    const level = context.gamification?.level || 1;
    const grit = context.gamification?.totalGrit || 0;

    let reply = '';

    if (p.includes('workout') || p.includes('chest') || p.includes('leg') || p.includes('back') || p.includes('arm') || p.includes('exercise')) {
      reply = `🔥 **ARC Workout Prescription**\n\nBased on your level (${level}) and current split:\n\n` +
        `• **Compound Anchor**: Incline Dumbbell Press (4 sets × 8–10 reps, RPE 8.5)\n` +
        `• **Secondary Builder**: Barbell Bench Press / Weighted Dips (3 sets × 6–8 reps)\n` +
        `• **Hypertrophy Isolation**: Cable Flyes (3 sets × 12–15 reps, 2-sec peak contraction)\n` +
        `• **Finisher**: Overhead Tricep Extension (3 sets × 12 reps) superset with Pushups to failure.\n\n` +
        `*Progressive Overload Rule: Add 1.25kg or 1 extra rep compared to last week.*`;
    } else if (p.includes('eat') || p.includes('protein') || p.includes('diet') || p.includes('food') || p.includes('calorie') || p.includes('meal')) {
      reply = `🥗 **ARC Nutrition Intelligence**\n\nTo optimize recovery and maintain your ${streak}-day streak:\n\n` +
        `• **Daily Protein Target**: Minimum 1.8g – 2.2g per kg of bodyweight.\n` +
        `• **Pre-Workout Fuel**: Fast-digesting carbs (banana + oats) 45–60 mins prior.\n` +
        `• **Post-Workout Anabolic Window**: 30–40g complete protein (whey/eggs/chicken/paneer/soya) within 90 minutes.\n` +
        `• **Hydration**: Drink 500ml water immediately upon waking to kickstart metabolic clearance.`;
    } else if (p.includes('tired') || p.includes('sleep') || p.includes('rest') || p.includes('sore') || p.includes('fatigue')) {
      reply = `🌙 **ARC Recovery Directive**\n\nYour data indicates cumulative strain over your ${streak}-day run:\n\n` +
        `• Prioritize 8+ hours of sleep tonight with lights out by 10:30 PM.\n` +
        `• Spend 10 minutes on light mobility or foam rolling rather than an intense secondary session.\n` +
        `• Ensure magnesium + adequate sodium intake to prevent cramps.\n` +
        `*Discipline also means knowing when to allow tissues to rebuild.*`;
    } else if (p.includes('streak') || p.includes('grit') || p.includes('level') || p.includes('progress')) {
      reply = `⚡ **Status Report**\n\n` +
        `• Current Consistency Streak: **${streak} Days**\n` +
        `• Total Accumulated GRIT: **${grit.toLocaleString()} XP**\n` +
        `• Current Discipline Tier: **Level ${level}**\n\n` +
        `Stay consistent and keep stacking days.`;
    } else {
      reply = `⚡ **ARC Intelligence Layer**\n\n` +
        `I have synchronized your data for **${context.identity.username}**.\n\n` +
        `You are on Day ${streak} with **${grit} lifetime GRIT**.\n\n` +
        `How would you like to optimize today?\n` +
        `• Build a customized workout routine\n` +
        `• Calculate daily macronutrients & meal breakdown\n` +
        `• Analyze recovery & sleep efficiency\n` +
        `• Review weekly consistency trends`;
    }

    return {
      content: reply,
      confidence: 'HIGH_CONTEXT',
      suggestedActions: [
        { label: 'Build Workout Routine', action: 'workout' },
        { label: 'Check Protein Targets', action: 'nutrition' },
        { label: 'Review Recovery Score', action: 'recovery' }
      ]
    };
  }
}

const provider = new EdgeFunctionAIProvider();

export const aiService = {
  async getDailyBriefing(profileId: string): Promise<AIResponse> {
    const id = profileId || 'musaveer';
    const { allowed } = await EntitlementService.checkAndRecordUsage(id, 'AI_DAILY_BRIEFING');
    if (!allowed) {
      return {
        content: "You've reached your daily AI allowance. Upgrade to Pro for unlimited fitness intelligence.",
        confidence: "INSUFFICIENT_CONTEXT"
      };
    }

    const categories: AIContextCategory[] = ['TRAINING', 'RECOVERY', 'GAMIFICATION'];
    const context = await buildFitnessContext(id, categories);
    return provider.generateDailyBriefing(context);
  },

  async askCoach(profileId: string, message: string): Promise<AIResponse> {
    const id = profileId || 'musaveer';
    const { allowed } = await EntitlementService.checkAndRecordUsage(id, 'MAX_AI_REQUESTS_PER_DAY');
    if (!allowed) {
      return {
        content: "You've reached your daily AI request allowance. Upgrade to Pro for more AI access.",
        confidence: "INSUFFICIENT_CONTEXT"
      };
    }

    const categories: AIContextCategory[] = ['TRAINING', 'NUTRITION', 'RECOVERY', 'GAMIFICATION', 'SOCIAL'];
    const context = await buildFitnessContext(id, categories);
    return provider.generateResponse(message, context);
  }
};

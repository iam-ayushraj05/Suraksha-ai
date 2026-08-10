'use client';

import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

const guides = [
  ['🌊', 'Flood', 'Move to higher ground when advised. Never walk or drive through floodwater.'],
  ['🌍', 'Earthquake', 'Drop, cover and hold on. After shaking stops, expect aftershocks.'],
  ['🌪️', 'Cyclone', 'Follow local evacuation orders, stay indoors, and keep an emergency kit ready.'],
  ['⛰️', 'Landslide', 'Leave unstable slopes early and avoid river valleys during intense rain.'],
  ['🔥', 'Heatwave', 'Drink water often, avoid peak afternoon heat, and check on vulnerable people.'],
  ['⚡', 'Lightning', 'When thunder roars, go indoors. Stay away from trees, water and metal.'],
  ['🌧️', 'Storm', 'Secure loose objects, avoid windows, and stay clear of fallen power lines.'],
  ['🎒', 'Emergency preparedness', 'Keep water, food, medicines, documents, a torch and a charged power bank together.'],
] as const;

export function SafetyGuidelinesView({ onBackToHome }: { onBackToHome: () => void }) {
  return (
    <main className="min-h-full w-full px-6 py-8 md:px-10 md:py-12">
      <div className="mx-auto max-w-4xl">
        <Button variant="ghost" onClick={onBackToHome} className="mb-8 text-[var(--text-secondary)]">
          <ArrowLeft className="mr-2 size-4" /> Back to chat
        </Button>
        <div className="mb-8 flex items-start gap-4">
          <div className="rounded-xl bg-[var(--accent-blue)]/10 p-3 text-[var(--accent-blue)]"><ShieldCheck /></div>
          <div><h1 className="text-2xl font-bold">Safety Guidelines</h1><p className="mt-1 text-sm text-[var(--text-secondary)]">Clear, practical preparedness guidance for common emergencies.</p></div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {guides.map(([icon, title, text]) => <article key={title} className="rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] p-5">
            <div className="text-xl" aria-hidden="true">{icon}</div><h2 className="mt-3 font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{text}</p>
          </article>)}
        </div>
        <p className="mt-8 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-[var(--text-secondary)]">For an immediate emergency, call <strong className="text-[var(--text-primary)]">112</strong>. Follow instructions from local authorities over any AI guidance.</p>
      </div>
    </main>
  );
}

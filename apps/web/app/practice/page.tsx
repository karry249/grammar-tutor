'use client';
import { useEffect, useMemo, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase';

type Q = { id?: string; type:string; prompt:any; explanation?:string; choices?:{id?:string;label:string;is_correct:boolean}[]; points?:number };

export default function PracticePage({ searchParams }:{searchParams?:{lesson?:string}}) {
  const sb = supabaseBrowser();
  const [qs, setQs] = useState<Q[]>([]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const mode = process.env.NEXT_PUBLIC_CONTENT_MODE ?? 'hybrid';
    const load = async () => {
      try {
        if (mode !== 'cloud' && !searchParams?.lesson) {
          const r = await fetch('/content/prepositions.json'); const j = await r.json();
          const lesson = j.topics[0].lessons[0];
          setQs(lesson.questions);
          return;
        }
        const { data } = await sb.from('questions').select('*, choices(*)').eq('lesson_id', searchParams?.lesson).order('order_index');
        if (data) setQs(data as any);
      } catch (e) { console.error(e); }
    };
    load();
  }, [searchParams?.lesson]);

  const q = qs[i];
  const options = useMemo(()=> q?.prompt?.options ?? q?.choices?.map(c=>c.label) ?? [], [q]);

  async function submit(label:string) {
    const correct = q?.choices ? q.choices.find(c=>c.label===label)?.is_correct : label === 'on';
    setScore(s => s + (correct ? (q?.points ?? 10) : 0));
    const user = (await sb.auth.getUser()).data.user;
    if (user && q?.id) {
      await sb.from('attempts').insert({
        user_id: user.id, question_id: q.id, is_correct: correct, response: {label}
      });
    }
    setI(i+1);
  }

  if (!q) return <div className="max-w-lg mx-auto text-center space-y-3">
    <div className="text-2xl font-semibold">Done!</div>
    <div>Your score: <span className="font-bold">{score}</span></div>
  </div>;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="text-lg font-medium">{q.prompt?.text ?? 'Question'}</div>
      <div className="grid gap-2">
        {options.map((o:string)=>(
          <button key={o} className="border rounded p-3 hover:bg-gray-50 text-left" onClick={()=>submit(o)}>{o}</button>
        ))}
      </div>
      <div className="text-sm opacity-70">Points: {q.points ?? 10}</div>
    </div>
  );
}

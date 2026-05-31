import { supabaseServer } from '@/lib/supabase';
import { fetchHybrid } from '@/lib/fetchContent';

function Render({ blocks }:{blocks:any[]}) {
  return (
    <div className="prose max-w-none">
      {blocks?.map((b:any,i:number)=>{
        if (b.type==='h2') return <h2 key={i}>{b.text}</h2>;
        if (b.type==='callout') return <div key={i} className={`p-3 rounded border ${b.kind==='tip'?'bg-green-50':'bg-yellow-50'}`}>{b.text}</div>;
        return <p key={i}>{b.text}</p>;
      })}
    </div>
  );
}

export default async function LessonPage({ params:{ slug, lesson }}:{params:{slug:string,lesson:string}}) {
  const data = await fetchHybrid(async () => {
    const sb = supabaseServer();
    const { data: l } = await sb.from('lessons').select('*').eq('id', lesson).single();
    const { data: questions } = await sb.from('questions').select('*, choices(*)').eq('lesson_id', lesson).order('order_index');
    return { l, questions };
  });

  const l = (data as any).l ?? (data as any).topics?.find((t:any)=>t.slug===slug)?.lessons?.[Number(lesson)] ?? {};
  const questions = (data as any).questions ?? l.questions ?? [];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">{l.title ?? 'Lesson'}</h1>
      <Render blocks={l.content ?? []}/>
      <a className="inline-block mt-4 px-4 py-2 rounded bg-black text-white" href={`/practice?lesson=${l.id ?? ''}`}>Practice</a>
    </div>
  );
}

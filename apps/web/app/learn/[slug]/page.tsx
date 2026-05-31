import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase';
import { fetchHybrid } from '@/lib/fetchContent';

export default async function TopicPage({ params:{ slug } }: { params:{ slug:string } }) {
  const data = await fetchHybrid(async () => {
    const sb = supabaseServer();
    const { data: topic } = await sb.from('topics').select('id, title, description').eq('slug', slug).single();
    const { data: lessons } = await sb.from('lessons').select('*').eq('topic_id', topic!.id).eq('published', true).order('order_index');
    return { topic, lessons };
  });

  const topic = (data as any).topic ?? { title: 'Prepositions', description: 'Offline content' };
  const lessons = (data as any).lessons ?? (data as any).topics?.find((t:any)=>t.slug===slug)?.lessons ?? [];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{topic.title}</h1>
        <p className="opacity-70">{topic.description}</p>
      </header>
      <ul className="space-y-2">
        {lessons.map((l:any, i:number)=>(
          <li key={l.id ?? i}>
            <Link className="block rounded-xl border p-4 hover:shadow" href={`/learn/${slug}/${l.id ?? i}`}>{l.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

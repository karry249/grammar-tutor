import { supabaseServer } from '@/lib/supabase';
import Link from 'next/link';
import { fetchHybrid } from '@/lib/fetchContent';

export default async function LearnPage() {
  const data = await fetchHybrid(async () => {
    const sb = supabaseServer();
    const { data: topics, error } = await sb.from('topics').select('*').eq('published', true).order('title');
    if (error) throw error; return { topics };
  });

  const topics: any[] = (data as any).topics ?? [];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {topics.map((t:any)=>(
        <Link key={t.slug} href={`/learn/${t.slug}`} className="block rounded-2xl border p-4 hover:shadow">
          <div className="text-lg font-semibold">{t.title}</div>
          <div className="text-sm opacity-70">{t.description}</div>
        </Link>
      ))}
    </div>
  );
}

import { supabaseServer } from '@/lib/supabase';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function CMS() {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return <div>Please <a className="underline" href="/auth">sign in</a>.</div>;

  const { data: me } = await sb.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'instructor' && me?.role !== 'admin') return <div>Not authorized.</div>;

  const { data: topics } = await sb.from('topics').select('id, slug, title, published').order('title');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">CMS</h1>
        <Link href="/cms/topic/new" className="px-3 py-2 bg-black text-white rounded">New Topic</Link>
      </div>
      <ul className="space-y-2">
        {topics?.map((t:any)=>(
          <li key={t.id} className="border rounded p-3 flex items-center justify-between">
            <div><div className="font-medium">{t.title}</div><div className="text-xs opacity-70">{t.slug} • {t.published ? 'Published' : 'Draft'}</div></div>
            <a className="underline" href={`/cms/topic/${t.id}`}>Edit</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

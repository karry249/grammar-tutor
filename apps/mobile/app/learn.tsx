import { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { supabase } from '../lib/supabase';

export default function Learn() {
  const [lessons, setLessons] = useState<any[]>([]);

  useEffect(()=>{(async()=>{
    try {
      const { data: topic } = await supabase.from('topics').select('id').eq('slug','prepositions').single();
      const { data: ls, error } = await supabase.from('lessons').select('*').eq('topic_id', topic!.id).eq('published', true).order('order_index');
      if (error) throw error; setLessons(ls ?? []);
    } catch {
      const j = require('../assets/prepositions.json');
      setLessons(j.topics[0].lessons);
    }
  })()},[]);

  return (
    <ScrollView style={{ padding: 16, marginTop: 40 }}>
      <Text style={{ fontSize: 20, fontWeight: '600', marginBottom: 12 }}>Prepositions</Text>
      {lessons.map((l:any,i:number)=>(
        <View key={i} style={{ borderWidth:1, borderRadius:12, padding:12, marginBottom:12 }}>
          <Text style={{ fontWeight:'600', marginBottom: 4 }}>{l.title}</Text>
          <Text>{l.excerpt}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

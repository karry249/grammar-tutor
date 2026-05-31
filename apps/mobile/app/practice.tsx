import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'offline_attempts';

async function pushPending() {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return;
  const attempts = JSON.parse(raw);
  if (!attempts.length) return;
  const user = (await supabase.auth.getUser()).data.user;
  if (!user) return;
  await supabase.from('attempts').insert(attempts.map((a:any)=>({ ...a, user_id: user.id })));
  await AsyncStorage.setItem(KEY, JSON.stringify([]));
}

export default function Practice() {
  const [qs, setQs] = useState<any[]>([]);
  const [i,setI]=useState(0); const [score,setScore]=useState(0);

  useEffect(()=>{(async()=>{
    try {
      const { data: topic } = await supabase.from('topics').select('id').eq('slug','prepositions').single();
      const { data: lessons } = await supabase.from('lessons').select('id').eq('topic_id', topic!.id).order('order_index');
      const { data } = await supabase.from('questions').select('*, choices(*)').eq('lesson_id', lessons![0].id).order('order_index');
      setQs(data ?? []);
    } catch {
      const local = require('../assets/prepositions.json');
      setQs(local.topics[0].lessons[0].questions);
    }
  })(); pushPending();},[]);

  const q = qs[i];
  async function answer(label:string) {
    const correct = q.choices ? q.choices.find((c:any)=>c.label===label)?.is_correct : label==='on';
    setScore(s=>s+(correct ? (q.points??10):0));
    const user = (await supabase.auth.getUser()).data.user;
    const attempt = { question_id: q.id, is_correct: correct, response: {label} };
    if (user && q.id) await supabase.from('attempts').insert({ ...attempt, user_id: user.id });
    else {
      const raw = (await AsyncStorage.getItem(KEY)) || '[]';
      const list = JSON.parse(raw); list.push(attempt); await AsyncStorage.setItem(KEY, JSON.stringify(list));
    }
    setI(i+1);
  }

  if(!q) return <View style={{ padding:16, marginTop: 40 }}><Text>Done. Score: {score}</Text></View>;
  const options = q.prompt?.options ?? q.choices?.map((c:any)=>c.label) ?? [];

  return (
    <View style={{ padding:16, marginTop: 40 }}>
      <Text style={{ fontSize:18, fontWeight:'600', marginBottom:12 }}>{q.prompt?.text}</Text>
      {options.map((o:string)=>(
        <TouchableOpacity key={o} onPress={()=>answer(o)} style={{ borderWidth:1, borderRadius:12, padding:12, marginBottom:8 }}>
          <Text>{o}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

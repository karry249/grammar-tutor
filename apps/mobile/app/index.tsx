import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { View, Text, TextInput, Button } from 'react-native';

export default function Home() {
  const [email, setEmail] = useState('');
  const [user, setUser] = useState<any>(null);

  useEffect(()=>{ supabase.auth.getUser().then(({data})=>setUser(data.user)); },[]);
  const signIn = async ()=> {
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) alert(error.message); else alert('Check your email for the magic link');
  };

  return (
    <View style={{ padding: 16, marginTop: 60 }}>
      <Text style={{ fontSize: 22, fontWeight: '600' }}>Grammar Tutor</Text>
      {user ? (
        <View style={{ marginTop: 16 }}>
          <Link href="/learn"><Text style={{ color: 'blue' }}>Start Learning</Text></Link>
          <Link href="/practice"><Text style={{ color: 'blue', marginTop: 8 }}>Practice</Text></Link>
        </View>
      ) : (
        <View style={{ gap: 8, marginTop: 16 }}>
          <TextInput placeholder="email@example.com" value={email} onChangeText={setEmail} style={{ borderWidth:1, padding:8, borderRadius:8 }} />
          <Button title="Send Magic Link" onPress={signIn} />
        </View>
      )}
    </View>
  );
}

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, SafeAreaView, StyleSheet } from 'react-native';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
// ✅ 경로 수정 완료
import { db } from '../src/lib/firebase'; 
import { MessageSquare, Users, CalendarDays, Trophy, ChevronRight, Leaf } from 'lucide-react-native';

export default function App() {
  const [posts, setPosts] = useState([]);
  const [memberCount, setMemberCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsSnap, membersSnap] = await Promise.all([
          getDocs(query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(3))),
          getDocs(collection(db, 'members'))
        ]);
        setPosts(postsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        setMemberCount(membersSnap.size);
      } catch (e) { 
        console.error("Firebase 연결 확인 필요:", e); 
      }
    };
    fetchData();
  }, []);

  return (
    <SafeAreaView style={{flex: 1}}>
      <ScrollView style={{backgroundColor: '#fff'}}>
        <View style={{backgroundColor: '#1a472a', padding: 24, paddingTop: 60}}>
          <Text style={{color: '#fff', fontSize: 28, fontWeight: 'bold'}}>
            뿌리 깊은 나무,{"\n"}<Text style={{color: '#eab308'}}>파한뿌리</Text>
          </Text>
        </View>

        <View style={{padding: 20}}>
          <Text style={{fontSize: 18, fontWeight: 'bold', marginBottom: 15}}>최근 게시글</Text>
          {posts.map(post => (
            <TouchableOpacity key={post.id} style={styles.postCard}>
              <Text style={{fontWeight: '500'}}>{post.title || "제목 없음"}</Text>
              <ChevronRight size={16} color="#999" />
            </TouchableOpacity>
          ))}
          {posts.length === 0 && <Text style={{color: '#999'}}>게시글을 불러오는 중이거나 데이터가 없습니다.</Text>}
        </View>
      </ScrollView>

      {/* ✅ 챗봇 버튼 고정 (사용자 요청 사항 반영) */}
      <TouchableOpacity  
        style={styles.floatingButton}
        onPress={() => console.log('문의하기 클릭')}
      >
        <MessageSquare size={24} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  postCard: {
    padding: 18, backgroundColor: '#f9f9f9', borderRadius: 12, 
    marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', borderWidth: 1, borderColor: '#eee'
  },
  floatingButton: {
    position: 'absolute', // 화면 고정
    bottom: 30, right: 20,
    backgroundColor: '#eab308', width: 60, height: 60, borderRadius: 30,
    justifyContent: 'center', alignItems: 'center', 
    elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 3.84
  }
});
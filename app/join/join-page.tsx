'use client';

import {addDoc, collection, serverTimestamp} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import {JoinForm, type SaveEntry} from './join-form';

const NEXT_SEASON = '2027-28';

// Sends a new club's entry to the league admin's inbox in Firebase.
const save: SaveEntry = async (entry) => {
  await addDoc(collection(db, 'clubEntries'), {
    season: NEXT_SEASON,
    ...entry,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
};

export function JoinPage(props: React.ComponentProps<typeof JoinForm>) {
  return <JoinForm {...props} save={save} />;
}

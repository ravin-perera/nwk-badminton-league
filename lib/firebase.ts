// Connects the website to the league's Firebase project.
// These values are safe to be public: they only say WHICH project to talk to.
// What anyone can actually read or write is decided by firestore.rules.
import {initializeApp, getApps} from 'firebase/app';
import {getFirestore} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBzhgBfeNX5KGnxeXZmUFg6Y20KLaCM_H8',
  authDomain: 'nwk-badminton-league.firebaseapp.com',
  projectId: 'nwk-badminton-league',
  storageBucket: 'nwk-badminton-league.firebasestorage.app',
  messagingSenderId: '764041136208',
  appId: '1:764041136208:web:4371f284869d2f271fe955',
};

export const app = getApps()[0] ?? initializeApp(firebaseConfig);
export const db = getFirestore(app);

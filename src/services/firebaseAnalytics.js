import * as firebase from 'firebase/app'
import 'firebase/analytics'

const firebaseConfig = {
  apiKey: "AIzaSyDyUC8m_PjKIHtp1ji5pWUp7dGA5_AoUTE",
  authDomain: "rinachanboard.firebaseapp.com",
  projectId: "rinachanboard",
  storageBucket: "rinachanboard.appspot.com",
  messagingSenderId: "82254203340",
  appId: "1:82254203340:web:4656f8fd4881c6851ef569",
  measurementId: "G-ED7L36V68S"
}

firebase.default.initializeApp(firebaseConfig)
export const analytics = firebase.default.analytics()
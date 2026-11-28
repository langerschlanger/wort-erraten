import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, signInAnonymously } from 'firebase/auth'
import { connectDatabaseEmulator, getDatabase } from 'firebase/database'

const env = import.meta.env
export const emulated = env.DEV && env.VITE_USE_EMULATORS === 'true'
const config = emulated ? {
  apiKey: 'demo-wortwechsel', projectId: 'demo-wortwechsel',
  databaseURL: 'https://demo-wortwechsel-default-rtdb.firebaseio.com'
} : {
  apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.VITE_FIREBASE_DATABASE_URL, projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID
}
export const configured = Boolean(config.apiKey && config.projectId && config.databaseURL)
const app = configured ? initializeApp(config) : null
const database = app ? getDatabase(app) : null
const auth = app ? getAuth(app) : null

if (emulated && auth && database) {
  connectAuthEmulator(auth, 'http://' + location.hostname + ':9099', { disableWarnings: true })
  connectDatabaseEmulator(database, location.hostname, 9000)
}
export function db() {
  if (!database) throw new Error('Firebase ist noch nicht eingerichtet. Die Einrichtung steht in der README.')
  return database
}
let signIn: Promise<string> | undefined
export async function identity() {
  if (!auth) { db(); throw new Error('Firebase fehlt.') }
  if (!signIn) {
    const instance = auth
    signIn = (async () => {
      await instance.authStateReady()
      return (instance.currentUser ?? (await signInAnonymously(instance)).user).uid
    })().catch(error => { signIn = undefined; throw error })
  }
  return signIn
}

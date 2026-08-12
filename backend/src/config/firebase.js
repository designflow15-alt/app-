const admin = require('firebase-admin');

let app = null;

function getFirebaseApp() {
  if (app) return app;

  if (!process.env.FIREBASE_PROJECT_ID) {
    return null;
  }

  app = admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    }),
  });

  return app;
}

function getFirestore() {
  const firebaseApp = getFirebaseApp();
  if (!firebaseApp) return null;
  return admin.firestore();
}

module.exports = { getFirebaseApp, getFirestore };

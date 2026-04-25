export const firebaseConfig = {
  apiKey: "AIzaSyBpybqDkvYLqyi08SOXzHyi6YSdtZkWSV4",
  authDomain: "chatroom-b274b.firebaseapp.com",
  projectId: "chatroom-b274b",
  storageBucket: "chatroom-b274b.firebasestorage.app",
  messagingSenderId: "271073882230",
  appId: "1:271073882230:web:aaa2c0ce01797d11be6f57",
  measurementId: "G-81J06L6ZR2"
};

export const firebaseProjectConfigured = Object.values(firebaseConfig).every(
  (value) => value && !String(value).startsWith("REPLACE_WITH_"),
);

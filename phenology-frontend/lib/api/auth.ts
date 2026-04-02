import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { firebaseAuth } from "../firebase/client";

export async function loginWithEmail(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(
    firebaseAuth,
    email,
    password
  );

  return credential.user;
}

export async function registerWithEmail(
  email: string,
  password: string,
  fullName?: string
) {
  const credential = await createUserWithEmailAndPassword(
    firebaseAuth,
    email,
    password
  );

  if (fullName?.trim()) {
    await updateProfile(credential.user, {
      displayName: fullName.trim(),
    });
  }

  return credential.user;
}

export async function forgotPassword(email: string) {
  await sendPasswordResetEmail(firebaseAuth, email);
}

export async function logout() {
  await signOut(firebaseAuth);
}
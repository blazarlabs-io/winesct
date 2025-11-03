/**
 * Firebase Authentication utilities
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  type User,
  type UserCredential,
} from "firebase/auth";
import { auth } from "./config";

export interface AuthError {
  code: string;
  message: string;
}

/**
 * Sign up a new user with email and password
 */
export async function signUp(
  email: string,
  password: string
): Promise<UserCredential> {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    // Send email verification
    if (userCredential.user) {
      await sendEmailVerification(userCredential.user);
    }
    return userCredential;
  } catch (error) {
    const firebaseError = error as { code: string; message: string };
    throw {
      code: firebaseError.code,
      message: getAuthErrorMessage(firebaseError.code),
    } as AuthError;
  }
}

/**
 * Sign in with email and password
 */
export async function signIn(
  email: string,
  password: string
): Promise<UserCredential> {
  try {
    return await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    const firebaseError = error as { code: string; message: string };
    throw {
      code: firebaseError.code,
      message: getAuthErrorMessage(firebaseError.code),
    } as AuthError;
  }
}

/**
 * Sign out current user
 */
export async function logOut(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    const firebaseError = error as { code: string; message: string };
    throw {
      code: firebaseError.code,
      message: getAuthErrorMessage(firebaseError.code),
    } as AuthError;
  }
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    const firebaseError = error as { code: string; message: string };
    throw {
      code: firebaseError.code,
      message: getAuthErrorMessage(firebaseError.code),
    } as AuthError;
  }
}

/**
 * Get user-friendly error messages in Spanish
 */
function getAuthErrorMessage(code: string): string {
  const errorMessages: Record<string, string> = {
    "auth/email-already-in-use": "Este correo electrónico ya está en uso",
    "auth/invalid-email": "Correo electrónico inválido",
    "auth/operation-not-allowed": "Operación no permitida",
    "auth/weak-password": "La contraseña es demasiado débil",
    "auth/user-disabled": "Esta cuenta ha sido deshabilitada",
    "auth/user-not-found": "Usuario no encontrado",
    "auth/wrong-password": "Contraseña incorrecta",
    "auth/too-many-requests":
      "Demasiados intentos fallidos. Intenta de nuevo más tarde",
    "auth/network-request-failed": "Error de red. Verifica tu conexión",
    "auth/requires-recent-login":
      "Por favor, inicia sesión nuevamente para realizar esta acción",
  };

  return errorMessages[code] || "Ocurrió un error. Por favor, intenta de nuevo";
}

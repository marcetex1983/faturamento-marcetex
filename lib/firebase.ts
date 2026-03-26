import { initializeFirebase } from "@/firebase";

// Unificando a instância do Firestore para usar a configuração centralizada do projeto
const { firestore } = initializeFirebase();
export const db = firestore;

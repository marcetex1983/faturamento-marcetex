
import { db } from "./firebase";
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  updateDoc, 
  doc, 
  Timestamp,
  deleteDoc
} from "firebase/firestore";

export interface MarcetexItem {
  quantity: number;
  name: string;
  unitPrice: number;
  totalPrice: number;
}

export interface MarcetexOccurrence {
  number: string;
  date: string;
  user: string;
  text: string;
}

export interface MarcetexInstallment {
  number: number;
  expectedDate: string;
  actualDate?: string;
  value: number;
}

export interface MarcetexOrder {
  id?: string;
  orderNumber: string;
  vendedor: string;
  saleDate: string;
  projectDescription: string;
  clientId: string;
  clientName: string; // denormalized for easier listing
  items: MarcetexItem[];
  totalItems: number;
  ipiPercent: number;
  ipiValue: number;
  shipping: number;
  finalTotal: number;
  paymentType: 'cash' | 'installments' | 'custom';
  paymentDetails: string;
  installmentsCount?: number;
  installments?: MarcetexInstallment[];
  expectedPaymentDate?: string;
  actualPaymentDate?: string;
  occurrences: MarcetexOccurrence[];
  status: 'pending' | 'paid' | 'late' | 'partial';
  createdAt: Timestamp | Date;
}

export interface MarcetexClient {
  id?: string;
  name: string;
  document: string;
  stateRegistration?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  additionalContacts?: { name: string; email: string; phone: string }[];
  cep?: string;
  address?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  hasCutoffDate?: boolean;
  cutoffDate?: string;
  createdAt?: Timestamp | Date;
}

export interface MarcetexTarefa {
  id?: string;
  titulo: string;
  descricao?: string;
  createdBy: string; // user UID
  createdByName: string; // user display name/email
  createdAt: Timestamp | Date;
  completedAt?: Timestamp | Date;
  completedBy?: string; // user UID
  completedByName?: string; // user display name/email
  status: 'pendente' | 'concluida';
}

const TAREFAS_COLLECTION = "tarefas";

// Nomes de coleções sincronizados com firestore.rules e backend.json
const ORDERS_COLLECTION = "pedidos";
const CLIENTS_COLLECTION = "clientes";

// Order Functions
export async function saveOrder(orderData: Omit<MarcetexOrder, 'id' | 'createdAt' | 'status'>) {
  const newOrder: Omit<MarcetexOrder, 'id'> = {
    ...orderData,
    createdAt: Timestamp.now(),
    status: 'pending',
  };

  const docRef = await addDoc(collection(db, ORDERS_COLLECTION), newOrder);
  return docRef.id;
}

export async function getOrders(): Promise<MarcetexOrder[]> {
  const q = query(collection(db, ORDERS_COLLECTION), orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as MarcetexOrder[];
}

export async function updateOrderStatus(orderId: string, status: MarcetexOrder['status']) {
  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  await updateDoc(orderRef, { status });
}

export async function deleteOrder(orderId: string) {
  await deleteDoc(doc(db, ORDERS_COLLECTION, orderId));
}

// Client Functions
export async function saveClient(clientData: Omit<MarcetexClient, 'id' | 'createdAt'>) {
  const newClient = {
    ...clientData,
    createdAt: Timestamp.now(),
  };
  const docRef = await addDoc(collection(db, CLIENTS_COLLECTION), newClient);
  return docRef.id;
}

export async function getClients(): Promise<MarcetexClient[]> {
  const q = query(collection(db, CLIENTS_COLLECTION), orderBy("name", "asc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as MarcetexClient[];
}

export async function deleteClient(clientId: string) {
  await deleteDoc(doc(db, CLIENTS_COLLECTION, clientId));
}

// Tarefa Functions
export async function saveTarefa(tarefaData: Omit<MarcetexTarefa, 'id' | 'createdAt' | 'status'>) {
  const newTarefa: Omit<MarcetexTarefa, 'id'> = {
    ...tarefaData,
    createdAt: Timestamp.now(),
    status: 'pendente',
  };
  const docRef = await addDoc(collection(db, TAREFAS_COLLECTION), newTarefa);
  return docRef.id;
}

export async function getTarefas(): Promise<MarcetexTarefa[]> {
  const q = query(collection(db, TAREFAS_COLLECTION), orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as MarcetexTarefa[];
}

export async function updateTarefa(tarefaId: string, updates: Partial<MarcetexTarefa>) {
  const tarefaRef = doc(db, TAREFAS_COLLECTION, tarefaId);
  await updateDoc(tarefaRef, updates);
}

export async function completeTarefa(tarefaId: string, userId: string, userName: string) {
  const tarefaRef = doc(db, TAREFAS_COLLECTION, tarefaId);
  await updateDoc(tarefaRef, {
    status: 'concluida',
    completedAt: Timestamp.now(),
    completedBy: userId,
    completedByName: userName
  });
}

export async function uncompleteTarefa(tarefaId: string) {
  const tarefaRef = doc(db, TAREFAS_COLLECTION, tarefaId);
  await updateDoc(tarefaRef, {
    status: 'pendente',
    completedAt: null,
    completedBy: null,
    completedByName: null
  });
}

export async function deleteTarefa(tarefaId: string) {
  await deleteDoc(doc(db, TAREFAS_COLLECTION, tarefaId));
}

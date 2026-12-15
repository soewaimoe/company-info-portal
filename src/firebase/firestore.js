import { db, isFirebaseConfigured } from '../firebase'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
} from 'firebase/firestore'

function requireFirestore() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Please check the application environment variables.')
  }
}

export async function createRecord(collectionName, data) {
  requireFirestore()
  if (!data || typeof data !== 'object') throw new Error('Record data is required.')
  return addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateRecord(collectionName, id, data) {
  requireFirestore()
  if (!id) throw new Error('Record ID is required.')
  return updateDoc(doc(db, collectionName, id), {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteRecord(collectionName, id) {
  requireFirestore()
  if (!id) throw new Error('Record ID is required.')
  return deleteDoc(doc(db, collectionName, id))
}

export async function listRecords(collectionName, options = {}) {
  requireFirestore()
  const constraints = []
  if (options.where) {
    constraints.push(where(...options.where))
  }
  if (options.orderBy) {
    constraints.push(orderBy(...(Array.isArray(options.orderBy) ? options.orderBy : [options.orderBy])))
  }
  if (options.pageSize) constraints.push(limit(options.pageSize))
  if (options.startAfter) constraints.push(startAfter(options.startAfter))
  const snapshot = await getDocs(query(collection(db, collectionName), ...constraints))
  return {
    records: snapshot.docs.map((item) => ({ id: item.id, ...item.data() })),
    lastDocument: snapshot.docs.at(-1) || null,
  }
}

export async function countRecords(collectionName, options = {}) {
  requireFirestore()
  const constraints = []
  if (options.where) constraints.push(where(...options.where))
  const snapshot = await getCountFromServer(query(collection(db, collectionName), ...constraints))
  return snapshot.data().count
}

export function watchCollection(collectionName, onData, onError, options = {}) {
  requireFirestore()
  const constraints = []
  if (options.where) constraints.push(where(...options.where))
  if (options.orderBy) {
    constraints.push(orderBy(...(Array.isArray(options.orderBy) ? options.orderBy : [options.orderBy])))
  }
  if (options.pageSize) constraints.push(limit(options.pageSize))
  return onSnapshot(
    query(collection(db, collectionName), ...constraints),
    (snapshot) => onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
    onError,
  )
}

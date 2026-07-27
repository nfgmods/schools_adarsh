import { db } from './firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  updateDoc, 
  query, 
  where 
} from 'firebase/firestore';

export interface User {
  id: string;
  username: string; // Used as the local display for login, but email for firebase
  email?: string;
  password?: string;
  role: 'admin' | 'teacher' | 'student';
  name: string;
  className?: string; // For students (class name) or teachers (department)
}

export const seedAdmin = async () => {
  try {
    const q = query(collection(db, 'users'), where('username', '==', 'adarsh'));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      const id = Date.now().toString();
      const newUser: User = {
        id,
        username: 'adarsh',
        password: 'yadav123',
        role: 'admin',
        name: 'Adarsh'
      };
      await setDoc(doc(db, 'users', id), newUser);
    }
  } catch (error) {
    console.error("Admin seed failed:", error);
  }
};

export const loginUser = async (username: string, password: string): Promise<User | null> => {
  try {
    const q = query(collection(db, 'users'), where('username', '==', username), where('password', '==', password));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const userData = querySnapshot.docs[0].data() as User;
      localStorage.setItem('tps_currentUser', JSON.stringify(userData));
      return userData;
    }
    return null;
  } catch (error) {
    console.error("Login failed:", error);
    return null;
  }
};

export const logoutUser = async () => {
  localStorage.removeItem('tps_currentUser');
};

export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem('tps_currentUser');
  return user ? JSON.parse(user) : null;
};

// --- Students ---

export const createStudent = async (studentData: Partial<User>) => {
  try {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
    
    const newUser: User = {
      id,
      username: studentData.username!,
      password: studentData.password!,
      role: 'student',
      name: studentData.name!,
      className: studentData.className || 'N/A'
    };
    
    await setDoc(doc(db, 'users', id), newUser);
    return newUser;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to create student');
  }
};

export const getStudents = async (): Promise<User[]> => {
  const q = query(collection(db, 'users'), where('role', '==', 'student'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as User);
};

export const deleteStudent = async (id: string) => {
  // We can only delete the Firestore doc from client securely.
  // Deleting the Firebase Auth user requires admin SDK, so we'll just delete the user doc for now.
  await deleteDoc(doc(db, 'users', id));
};

export const updateStudent = async (id: string, studentData: Partial<User>) => {
  const docRef = doc(db, 'users', id);
  await updateDoc(docRef, { ...studentData });
  const docSnap = await getDoc(docRef);
  return docSnap.data() as User;
};

// --- Teachers ---

export const createTeacher = async (teacherData: Partial<User>) => {
  try {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
    
    const newUser: User = {
      id,
      username: teacherData.username!,
      password: teacherData.password!,
      role: 'teacher',
      name: teacherData.name!,
      className: teacherData.className || 'General' // Department/Subject
    };
    
    await setDoc(doc(db, 'users', id), newUser);
    return newUser;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to create teacher');
  }
};

export const getTeachers = async (): Promise<User[]> => {
  const q = query(collection(db, 'users'), where('role', '==', 'teacher'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as User);
};

export const deleteTeacher = async (id: string) => {
  await deleteDoc(doc(db, 'users', id));
};

export const updateTeacher = async (id: string, teacherData: Partial<User>) => {
  const docRef = doc(db, 'users', id);
  await updateDoc(docRef, { ...teacherData });
  const docSnap = await getDoc(docRef);
  return docSnap.data() as User;
};

// --- Utils ---
export const getUniqueClasses = async (): Promise<string[]> => {
  const students = await getStudents();
  const classes = students.map(s => s.className).filter(Boolean) as string[];
  return [...new Set(classes)].sort();
};

import { db, storage } from './firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export interface Assignment {
  id: string;
  title: string;
  description: string;
  className: string;
  dueDate: string;
  teacherId: string;
  teacherName: string;
  createdAt: string;
  attachmentName?: string;
  attachmentData?: string;
  attachmentType?: string;
}

export const getAssignments = async (className?: string): Promise<Assignment[]> => {
  let q;
  if (className) {
    q = query(collection(db, 'assignments'), where('className', '==', className));
  } else {
    q = query(collection(db, 'assignments'));
  }
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Assignment));
};

export const createAssignment = async (assignment: Omit<Assignment, 'id' | 'createdAt'>): Promise<Assignment> => {
  const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
  const newAssignment: Assignment = {
    ...assignment,
    id,
    createdAt: new Date().toISOString()
  };
  
  await setDoc(doc(db, 'assignments', id), newAssignment);
  return newAssignment;
};

export const uploadAttachment = async (file: File): Promise<string> => {
  const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
  
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const base64Data = event.target?.result as string;
        const CHUNK_SIZE = 700 * 1024; // 700KB
        const totalChunks = Math.ceil(base64Data.length / CHUNK_SIZE);
        
        const promises = [];
        for (let i = 0; i < totalChunks; i++) {
          const chunk = base64Data.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
          const chunkId = `${id}_chunk_${i}`;
          promises.push(
            setDoc(doc(db, 'assignment_attachments', chunkId), {
              fileId: id,
              chunkIndex: i,
              data: chunk
            })
          );
        }
        await Promise.all(promises);
        resolve(`firestore-chunked:${id}`);
      } catch (err) {
        console.error("Upload Error:", err);
        reject(new Error("Failed to upload file to Firestore chunks"));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const getAttachmentData = async (attachmentData: string): Promise<string> => {
  if (attachmentData.startsWith('firestore-chunked:')) {
    const fileId = attachmentData.split(':')[1];
    const q = query(collection(db, 'assignment_attachments'), where('fileId', '==', fileId));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) return "";
    
    const chunks = querySnapshot.docs.map(doc => doc.data() as { chunkIndex: number, data: string });
    chunks.sort((a, b) => a.chunkIndex - b.chunkIndex);
    return chunks.map(c => c.data).join('');
  }
  return attachmentData;
};

export const deleteAssignment = async (id: string) => {
  await deleteDoc(doc(db, 'assignments', id));
};

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: 'Present' | 'Absent';
  className: string;
}

export const getAttendance = async (date: string, className: string): Promise<AttendanceRecord[]> => {
  const q = query(
    collection(db, 'attendance'), 
    where('date', '==', date),
    where('className', '==', className)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as AttendanceRecord);
};

export const getStudentAttendance = async (studentId: string): Promise<AttendanceRecord[]> => {
  const q = query(collection(db, 'attendance'), where('studentId', '==', studentId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as AttendanceRecord);
};

export const getClassAttendance = async (className: string): Promise<AttendanceRecord[]> => {
  const q = query(collection(db, 'attendance'), where('className', '==', className));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as AttendanceRecord);
};

export const saveAttendance = async (recordsToSave: Omit<AttendanceRecord, 'id'>[]) => {
  // First, delete existing records for the same studentId and date
  // Since we don't have a batch delete easily here without multiple queries, 
  // we'll just setDoc with a deterministic ID based on studentId + date
  
  const promises = recordsToSave.map(newRec => {
    const id = `${newRec.studentId}_${newRec.date}`;
    return setDoc(doc(db, 'attendance', id), {
      ...newRec,
      id
    });
  });
  
  await Promise.all(promises);
};

export interface ScheduleRecord {
  id: string;
  teacherId: string;
  teacherName: string;
  className: string;
  subject: string;
  time: string;
  dayOfWeek: string;
}

export const getTeacherSchedules = async (teacherId: string): Promise<ScheduleRecord[]> => {
  const q = query(collection(db, 'schedules'), where('teacherId', '==', teacherId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as ScheduleRecord));
};

export const getStudentSchedules = async (className: string): Promise<ScheduleRecord[]> => {
  const q = query(collection(db, 'schedules'), where('className', '==', className));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as ScheduleRecord));
};

export const createSchedule = async (schedule: Omit<ScheduleRecord, 'id'>): Promise<ScheduleRecord> => {
  const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
  const newSchedule: ScheduleRecord = { ...schedule, id };
  await setDoc(doc(db, 'schedules', id), newSchedule);
  return newSchedule;
};

export const deleteSchedule = async (id: string) => {
  await deleteDoc(doc(db, 'schedules', id));
};

export interface NotificationRecord {
  id: string;
  title: string;
  message: string;
  targetRole: string;
  createdAt: string;
  createdBy: string;
}

export const createNotification = async (notification: Omit<NotificationRecord, 'id' | 'createdAt'>): Promise<NotificationRecord> => {
  const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
  const newNotification: NotificationRecord = {
    ...notification,
    id,
    createdAt: new Date().toISOString()
  };
  await setDoc(doc(db, 'notifications', id), newNotification);
  return newNotification;
};

export const getNotifications = async (role: string): Promise<NotificationRecord[]> => {
  let q;
  if (role === 'all') {
    q = query(collection(db, 'notifications'));
  } else {
    q = query(collection(db, 'notifications'), where('targetRole', 'in', [role, 'all']));
  }
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as NotificationRecord)).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const deleteNotification = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, 'notifications', id));
};

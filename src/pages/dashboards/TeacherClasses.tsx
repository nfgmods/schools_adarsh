import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Users, CheckCircle, XCircle, Search, Save, Calendar as CalendarIcon, History, X } from "lucide-react";
import { getUniqueClasses, getStudents, User } from "../../lib/auth";
import { saveAttendance, getAttendance, getClassAttendance, AttendanceRecord } from "../../lib/api";

export default function TeacherClasses() {
  const [classes, setClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [classAttendanceHistory, setClassAttendanceHistory] = useState<AttendanceRecord[]>([]);
  const [viewingHistoryFor, setViewingHistoryFor] = useState<User | null>(null);
  
  // yyyy-mm-dd format for today
  const today = new Date().toISOString().split('T')[0];
  const [attendanceDate, setAttendanceDate] = useState(today);
  const [attendanceState, setAttendanceState] = useState<Record<string, 'Present' | 'Absent'>>({});
  const [success, setSuccess] = useState("");

  useEffect(() => {
    getUniqueClasses().then(setClasses);
  }, []);

  const handleSelectClass = async (className: string) => {
    setSelectedClass(className);
    const allStudents = await getStudents();
    const classStudents = allStudents.filter(s => s.className === className);
    setStudents(classStudents);
    setSuccess("");
    
    // Load class history for tracking
    const history = await getClassAttendance(className);
    setClassAttendanceHistory(history);
    
    // Load existing attendance for specific date
    const existingRecords = await getAttendance(attendanceDate, className);
    const newAttState: Record<string, 'Present' | 'Absent'> = {};
    
    classStudents.forEach(student => {
      const record = existingRecords.find(r => r.studentId === student.id);
      newAttState[student.id] = record ? record.status : 'Present'; // Default to Present
    });
    setAttendanceState(newAttState);
  };

  useEffect(() => {
    if (selectedClass) {
      handleSelectClass(selectedClass); // Reload attendance when date changes
    }
  }, [attendanceDate]);

  const handleAttendanceChange = (studentId: string, status: 'Present' | 'Absent') => {
    setAttendanceState(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSaveAttendance = async () => {
    if (!selectedClass) return;
    
    const recordsToSave: Omit<AttendanceRecord, 'id'>[] = Object.entries(attendanceState).map(([studentId, status]) => ({
      studentId,
      date: attendanceDate,
      status,
      className: selectedClass
    }));

    await saveAttendance(recordsToSave);
    setSuccess("Attendance saved successfully!");
    setTimeout(() => setSuccess(""), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Class Attendance</h1>
          <p className="text-sm text-slate-500 mt-1">Select a class to view students and mark attendance.</p>
        </div>
      </div>

      {!selectedClass ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.length === 0 ? (
            <div className="col-span-full p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200 shadow-sm">
              No classes found. Ask the administrator to add students.
            </div>
          ) : (
            classes.map(className => (
              <motion.button
                key={className}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => handleSelectClass(className)}
                className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all text-left flex items-center gap-4 group"
              >
                <div className="h-12 w-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{className}</h3>
                  <p className="text-sm text-slate-500">View & Mark Attendance</p>
                </div>
              </motion.button>
            ))
          )}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
        >
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <button 
                  onClick={() => setSelectedClass(null)}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  &larr; Back to Classes
                </button>
              </div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" /> {selectedClass}
              </h2>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm">
                <CalendarIcon className="h-4 w-4 text-slate-400" />
                <input 
                  type="date" 
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  className="text-sm border-none focus:ring-0 p-0 text-slate-700"
                  max={today}
                />
              </div>
              <button
                onClick={handleSaveAttendance}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
              >
                <Save className="h-4 w-4" /> Save
              </button>
            </div>
          </div>

          {success && (
            <div className="m-6 p-4 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5" /> {success}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200 border-t">
                <tr>
                  <th className="px-6 py-4 font-medium">Student Name</th>
                  <th className="px-6 py-4 font-medium">Username ID</th>
                  <th className="px-6 py-4 font-medium text-center">History (All Time)</th>
                  <th className="px-6 py-4 font-medium text-right">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                      No students enrolled in this class.
                    </td>
                  </tr>
                ) : (
                  students.map(student => {
                    const studentHistory = classAttendanceHistory.filter(r => r.studentId === student.id);
                    const totalDays = studentHistory.length;
                    const presentDays = studentHistory.filter(r => r.status === 'Present').length;
                    const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;
                    const absences = studentHistory.filter(r => r.status === 'Absent').sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

                    return (
                    <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900">{student.name}</td>
                      <td className="px-6 py-4">{student.username}</td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${percentage >= 75 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                            {percentage}%
                          </span>
                          {absences.length > 0 && (
                            <button 
                              onClick={() => setViewingHistoryFor(student)}
                              className="text-[10px] text-blue-600 hover:underline flex items-center gap-1 font-medium"
                            >
                              <History className="h-3 w-3" /> {absences.length} Absences
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
                          <button
                            onClick={() => handleAttendanceChange(student.id, 'Present')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                              attendanceState[student.id] === 'Present' 
                                ? 'bg-emerald-100 text-emerald-700' 
                                : 'text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            <CheckCircle className="h-4 w-4" /> Present
                          </button>
                          <button
                            onClick={() => handleAttendanceChange(student.id, 'Absent')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                              attendanceState[student.id] === 'Absent' 
                                ? 'bg-red-100 text-red-700' 
                                : 'text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            <XCircle className="h-4 w-4" /> Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* History Modal */}
      <AnimatePresence>
        {viewingHistoryFor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <History className="h-4 w-4 text-slate-500" />
                  Absence History
                </h3>
                <button
                  onClick={() => setViewingHistoryFor(null)}
                  className="p-1 hover:bg-slate-200 rounded-md transition-colors"
                >
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>
              <div className="p-6">
                <p className="text-sm font-medium text-slate-700 mb-4 border-b border-slate-100 pb-2">
                  Student: {viewingHistoryFor.name}
                </p>
                <div className="max-h-60 overflow-y-auto pr-2 space-y-2">
                  {(() => {
                    const absences = classAttendanceHistory
                      .filter(r => r.studentId === viewingHistoryFor.id && r.status === 'Absent')
                      .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                    
                    if (absences.length === 0) {
                      return <p className="text-sm text-slate-500 italic">No absences recorded.</p>;
                    }
                    return absences.map(record => (
                      <div key={record.id} className="flex justify-between items-center bg-red-50 text-red-700 px-3 py-2 rounded-lg text-sm border border-red-100">
                        <span className="font-medium flex items-center gap-1.5">
                          <CalendarIcon className="h-3.5 w-3.5" /> 
                          {new Date(record.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span className="font-bold">Absent</span>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

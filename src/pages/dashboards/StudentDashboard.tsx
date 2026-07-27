import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Calendar, Clock, Award, FileText, CheckCircle, XCircle, Paperclip, Download, Eye, X } from "lucide-react";
import { getCurrentUser } from "../../lib/auth";
import { getAssignments, getStudentAttendance, getAttachmentData, getStudentSchedules } from "../../lib/api";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Assignment, AttendanceRecord, ScheduleRecord } from "../../lib/api";

export default function StudentDashboard() {
  const user = getCurrentUser();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [schedules, setSchedules] = useState<ScheduleRecord[]>([]);
  const [viewingTask, setViewingTask] = useState<Assignment | null>(null);
  const [loadedAttachmentData, setLoadedAttachmentData] = useState<string>("");
  const [isLoadingAttachment, setIsLoadingAttachment] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (user?.className) {
        setAssignments(await getAssignments(user.className));
        setSchedules(await getStudentSchedules(user.className));
      }
      if (user?.id) {
        setAttendance(await getStudentAttendance(user.id));
      }
    };
    fetchData();
  }, [user?.className, user?.id]);

  const handleViewTask = async (task: Assignment) => {
    setViewingTask(task);
    if (task.attachmentData) {
      if (task.attachmentData.startsWith('firestore-chunked:')) {
        setIsLoadingAttachment(true);
        try {
          const fullData = await getAttachmentData(task.attachmentData);
          setLoadedAttachmentData(fullData);
        } catch (e) {
          console.error(e);
        } finally {
          setIsLoadingAttachment(false);
        }
      } else {
        setLoadedAttachmentData(task.attachmentData);
      }
    }
  };

  // Calculate attendance percentage
  const totalDays = attendance.length;
  const presentDays = attendance.filter(r => r.status === 'Present').length;
  const attendancePercentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;
  
  const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const [selectedDay, setSelectedDay] = useState(currentDay);

  const displayedSchedules = schedules
    .filter(s => s.dayOfWeek === selectedDay || s.dayOfWeek === 'Everyday')
    .sort((a, b) => a.time.localeCompare(b.time));

  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-md">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0] || 'Student'}!</h1>
          <p className="text-blue-100 mt-1">{user?.className || 'N/A'} • Username: {user?.username}</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <p className="text-xs text-blue-100 font-medium uppercase tracking-wider">Attendance</p>
            <p className="text-2xl font-bold">{attendancePercentage}%</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <p className="text-xs text-blue-100 font-medium uppercase tracking-wider">Tasks</p>
            <p className="text-2xl font-bold">{assignments.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-white shadow-sm ring-1 ring-slate-100 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-600" /> Schedule
              </h3>
              <select 
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border-0 cursor-pointer focus:ring-0"
              >
                {daysOfWeek.map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-4">
              {displayedSchedules.length === 0 ? (
                <div className="text-center py-8 text-slate-500 border border-dashed border-slate-200 rounded-lg">
                  No classes scheduled for {selectedDay}.
                </div>
              ) : (
                displayedSchedules.map((cls, i) => (
                  <div key={i} className="flex gap-4 items-start relative pb-4 last:pb-0">
                    {/* Timeline line */}
                    {i !== displayedSchedules.length - 1 && <div className="absolute left-6 top-10 bottom-0 w-px bg-slate-200"></div>}
                    
                    <div className="flex flex-col items-center">
                      <div className={`w-12 text-xs font-bold text-slate-500 text-right mt-1`}>
                        {cls.time.split(" ")[0]}
                      </div>
                    </div>
                    
                    <div className={`h-3 w-3 mt-1.5 rounded-full z-10 ring-4 ring-white bg-blue-400`}></div>
                    
                    <div className={`flex-1 rounded-lg p-4 border border-slate-100 bg-white hover:border-blue-200 hover:bg-blue-50 transition-colors`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className={`font-semibold text-slate-900`}>
                            {cls.subject}
                          </h4>
                          <p className="text-sm text-slate-500 mt-1">{cls.teacherName}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>

        {/* Sidebar widgets */}
        <div className="space-y-6">
          {/* Homework/Assignments (Dynamic) */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-xl bg-white shadow-sm ring-1 ring-slate-100 p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-indigo-600" /> Pending Tasks
              </h3>
              <Link to="/dashboard/student/homework" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">View All</Link>
            </div>
            <div className="space-y-3">
              {assignments.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4 bg-slate-50 rounded-lg">No pending assignments! 🎉</p>
              ) : (
                assignments.map((task) => (
                  <div 
                    key={task.id} 
                    onClick={() => handleViewTask(task)}
                    className="group flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 cursor-pointer"
                  >
                    <div className="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">{task.title}</h4>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Due {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">By: {task.teacherName}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>

          {/* Recent Attendance */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-xl bg-white shadow-sm ring-1 ring-slate-100 p-6"
          >
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2 mb-4">
              <Award className="h-5 w-5 text-amber-500" /> Recent Attendance
            </h3>
            <div className="space-y-3">
              {attendance.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4 bg-slate-50 rounded-lg">No records available.</p>
              ) : (
                [...attendance].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 4).map((record) => (
                  <div key={record.id} className="flex items-center justify-between border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      {record.status === 'Present' ? 
                        <CheckCircle className="h-5 w-5 text-emerald-500" /> : 
                        <XCircle className="h-5 w-5 text-red-500" />
                      }
                      <h4 className="text-sm font-medium text-slate-900">
                        {new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </h4>
                    </div>
                    <span className={`inline-block px-2 py-1 rounded font-bold text-xs ${
                      record.status === 'Present' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {record.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Task Modal */}
      <AnimatePresence>
        {viewingTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  {viewingTask.title}
                </h3>
                <button
                  onClick={() => {
                    setViewingTask(null);
                    setLoadedAttachmentData("");
                  }}
                  className="p-1 hover:bg-slate-200 rounded-md transition-colors"
                >
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto">
                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium">Due Date</p>
                    <p className="text-sm font-bold text-slate-900">{new Date(viewingTask.dueDate).toLocaleDateString()}</p>
                  </div>
                  <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium">Teacher</p>
                    <p className="text-sm font-bold text-slate-900">{viewingTask.teacherName}</p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <h4 className="text-sm font-bold text-slate-900 mb-2">Instructions</h4>
                  <div className="prose prose-sm prose-slate max-w-none bg-slate-50 p-4 rounded-xl border border-slate-100 whitespace-pre-wrap">
                    {viewingTask.description}
                  </div>
                </div>

                {viewingTask.attachmentName && (
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 mb-2">Attachment</h4>
                    <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-white">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="h-10 w-10 bg-blue-50 rounded flex items-center justify-center shrink-0">
                          <Paperclip className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="truncate">
                          <p className="text-sm font-medium text-slate-900 truncate">{viewingTask.attachmentName}</p>
                          <p className="text-xs text-slate-500 uppercase">{viewingTask.attachmentType}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {isLoadingAttachment ? (
                          <div className="h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        ) : loadedAttachmentData ? (
                          <>
                            {viewingTask.attachmentType?.startsWith('image/') && (
                              <a 
                                href={loadedAttachmentData} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                title="View Image"
                              >
                                <Eye className="h-4 w-4" />
                              </a>
                            )}
                            <a 
                              href={loadedAttachmentData} 
                              download={viewingTask.attachmentName}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="Download File"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Not available</span>
                        )}
                      </div>
                    </div>
                    {loadedAttachmentData && viewingTask.attachmentType?.startsWith('image/') && (
                      <div className="mt-3 border border-slate-200 rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center p-2">
                        <img src={loadedAttachmentData} alt="Attachment Preview" className="max-h-60 object-contain rounded" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { motion, AnimatePresence } from "motion/react";
import { Users, FileText, Calendar, CheckSquare, MessageSquare, Plus, X, Clock, BookOpen, Trash2 } from "lucide-react";
import { getCurrentUser, getUniqueClasses } from "../../lib/auth";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { getTeacherSchedules, createSchedule, deleteSchedule, ScheduleRecord } from "../../lib/api";

export default function TeacherDashboard() {
  const user = getCurrentUser();
  const navigate = useNavigate();
  
  const [schedules, setSchedules] = useState<ScheduleRecord[]>([]);
  const [showAddSchedule, setShowAddSchedule] = useState(false);
  const [classes, setClasses] = useState<string[]>([]);
  
  const [newClass, setNewClass] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newDay, setNewDay] = useState("Monday");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  useEffect(() => {
    if (user?.id) {
      loadSchedules();
    }
    getUniqueClasses().then(setClasses);
  }, [user?.id]);

  const loadSchedules = async () => {
    if (!user?.id) return;
    const data = await getTeacherSchedules(user.id);
    setSchedules(data);
  };

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClass || !newSubject || !newTime || !newDay) return;
    
    setIsSubmitting(true);
    try {
      await createSchedule({
        teacherId: user?.id || '',
        teacherName: user?.name || 'Teacher',
        className: newClass,
        subject: newSubject,
        time: newTime,
        dayOfWeek: newDay
      });
      setShowAddSchedule(false);
      setNewClass("");
      setNewSubject("");
      setNewTime("");
      setNewDay("Monday");
      loadSchedules();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    try {
      await deleteSchedule(id);
      setSchedules(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      console.error("Error deleting schedule", err);
    }
  };

  const [selectedDay, setSelectedDay] = useState(currentDay);

  const displayedSchedules = schedules
    .filter(s => s.dayOfWeek === selectedDay || s.dayOfWeek === 'Everyday')
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <h1 className="text-2xl font-bold text-white">Teacher Portal</h1>
          <p className="text-slate-400 mt-1">{user?.name || 'Teacher'} • Faculty Member</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <button 
            onClick={() => setShowAddSchedule(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
          >
            <Calendar className="h-4 w-4" /> Add Schedule
          </button>
          <button 
            onClick={() => navigate('/dashboard/teacher/classes')}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
          >
            <CheckSquare className="h-4 w-4" /> Take Attendance
          </button>
          <button 
            onClick={() => navigate('/dashboard/teacher/assignments')}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
          >
            + Create Assignment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "My Classes", value: classes.length.toString(), icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Selected Day Classes", value: displayedSchedules.length.toString(), icon: Calendar, color: "text-indigo-600", bg: "bg-indigo-50" },
          { label: "Pending Grades", value: "28", icon: FileText, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "New Messages", value: "5", icon: MessageSquare, color: "text-emerald-600", bg: "bg-emerald-50" },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-xl p-5 shadow-sm ring-1 ring-slate-100 flex items-center gap-4"
          >
            <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Classes Table */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-xl bg-white shadow-sm ring-1 ring-slate-100 overflow-hidden flex flex-col"
        >
          <div className="border-b border-slate-100 px-6 py-4 flex justify-between items-center bg-slate-50/50">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-600" /> Schedule
            </h3>
            <select 
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg border-0 cursor-pointer focus:ring-0"
            >
              {daysOfWeek.map(day => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
          </div>
          <div className="p-0 flex-1 overflow-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3 font-medium">Time</th>
                  <th className="px-6 py-3 font-medium">Class</th>
                  <th className="px-6 py-3 font-medium">Subject</th>
                  <th className="px-6 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {displayedSchedules.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                      No classes scheduled for {selectedDay}.
                    </td>
                  </tr>
                ) : (
                  displayedSchedules.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{row.time}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{row.className}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{row.subject}</td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => navigate('/dashboard/teacher/classes')}
                            className="text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-emerald-100 transition-colors"
                          >
                            Attendance
                          </button>
                          <button
                            onClick={() => handleDeleteSchedule(row.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Quick Actions & Tasks */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-xl bg-white shadow-sm ring-1 ring-slate-100 p-6 flex flex-col"
        >
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center justify-between">
            <span>All Schedules</span>
            <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{schedules.length} Total</span>
          </h3>
          <div className="space-y-3 flex-1 overflow-auto pr-2">
            {schedules.length === 0 ? (
              <div className="text-center py-8 text-slate-500 border border-dashed border-slate-200 rounded-lg">
                No schedules added yet.<br/>
                <button onClick={() => setShowAddSchedule(true)} className="text-blue-600 hover:underline mt-2">Add your first schedule</button>
              </div>
            ) : (
              schedules.map((s) => (
                <div key={s.id} className="flex flex-col gap-1 p-3 rounded-lg border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-900">{s.subject} ({s.className})</span>
                    <span className="text-xs font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">{s.dayOfWeek}</span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-slate-600 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {s.time}
                    </span>
                    <button onClick={() => handleDeleteSchedule(s.id)} className="text-slate-400 hover:text-red-500"><Trash2 className="h-3.5 w-3.5"/></button>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      {/* Add Schedule Modal */}
      <AnimatePresence>
        {showAddSchedule && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-indigo-600" />
                  Add Class Schedule
                </h3>
                <button
                  onClick={() => setShowAddSchedule(false)}
                  className="p-1 hover:bg-slate-200 rounded-md transition-colors"
                >
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>
              <form onSubmit={handleAddSchedule} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Class</label>
                  <select
                    value={newClass}
                    onChange={(e) => setNewClass(e.target.value)}
                    required
                    className="w-full rounded-lg border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                  >
                    <option value="">Select a class</option>
                    {classes.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                  <input
                    type="text"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="e.g. Mathematics"
                    required
                    className="w-full rounded-lg border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Day of Week</label>
                  <select
                    value={newDay}
                    onChange={(e) => setNewDay(e.target.value)}
                    required
                    className="w-full rounded-lg border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                  >
                    {daysOfWeek.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="e.g. 08:30 AM - 09:30 AM"
                    required
                    className="w-full rounded-lg border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddSchedule(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : 'Save Schedule'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

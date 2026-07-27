import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { GraduationCap, Plus, Search, Key, Trash2, Edit2, AlertCircle, BookOpen } from "lucide-react";
import { getTeachers, createTeacher, deleteTeacher, updateTeacher } from "../../lib/auth";
import type { User } from "../../lib/auth";

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState<User[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editTeacherId, setEditTeacherId] = useState<string | null>(null);
  const [teacherToDelete, setTeacherToDelete] = useState<string | null>(null);
  
  // Form State
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState(""); // Reusing className field for department
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    setTeachers(await getTeachers());
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name || !username || !password || !department) {
      setError("All fields are required");
      return;
    }

    try {
      if (editTeacherId) {
        await updateTeacher(editTeacherId, { name, username, password, className: department });
        setSuccess("Teacher updated successfully!");
      } else {
        await createTeacher({ name, username, password, className: department });
        setSuccess("Teacher created successfully!");
      }
      setName("");
      setUsername("");
      setPassword("");
      setDepartment("");
      setEditTeacherId(null);
      loadTeachers();
      setTimeout(() => {
        setShowAddForm(false);
        setSuccess("");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Failed to save teacher");
    }
  };

  const openEditForm = (teacher: User) => {
    setEditTeacherId(teacher.id);
    setName(teacher.name || "");
    setUsername(teacher.username || "");
    setPassword(teacher.password || "");
    setDepartment(teacher.className || "");
    setShowAddForm(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditTeacherId(null);
    setName("");
    setUsername("");
    setPassword("");
    setDepartment("");
    setError("");
    setSuccess("");
  };

  const confirmDelete = (id: string) => {
    setTeacherToDelete(id);
  };

  const executeDelete = async () => {
    if (teacherToDelete) {
      await deleteTeacher(teacherToDelete);
      loadTeachers();
      setTeacherToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Teacher Management</h1>
          <p className="text-sm text-slate-500 mt-1">Manage teacher accounts and credentials.</p>
        </div>
        <button
          onClick={() => showAddForm ? handleCancel() : setShowAddForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
        >
          {showAddForm ? "Cancel" : <><Plus className="h-4 w-4" /> Add New Teacher</>}
        </button>
      </div>

      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-100"
        >
          <div className="mb-6 border-b border-slate-100 pb-4">
            <h3 className="text-lg font-semibold text-slate-900">{editTeacherId ? 'Edit Teacher Account' : 'Create Teacher Account'}</h3>
            <p className="text-sm text-slate-500">The teacher can use these credentials to log into their dashboard.</p>
          </div>

          <form onSubmit={handleAddTeacher} className="space-y-4 max-w-2xl">
            {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
            {success && <div className="p-3 bg-emerald-50 text-emerald-600 text-sm rounded-lg border border-emerald-100">{success}</div>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border-slate-200 py-2 px-3 text-sm focus:ring-blue-500 focus:border-blue-500 ring-1 ring-slate-200"
                  placeholder="e.g. Jane Smith"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Department / Subject</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-lg border-slate-200 py-2 px-3 text-sm focus:ring-blue-500 focus:border-blue-500 ring-1 ring-slate-200"
                  placeholder="e.g. Mathematics"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-lg border-slate-200 py-2 px-3 text-sm focus:ring-blue-500 focus:border-blue-500 ring-1 ring-slate-200"
                  placeholder="e.g. jane.smith"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border-slate-200 py-2 px-3 text-sm focus:ring-blue-500 focus:border-blue-500 ring-1 ring-slate-200"
                  placeholder="Enter a secure password"
                />
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
              >
                {editTeacherId ? 'Save Changes' : 'Create Teacher'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Teachers List */}
      <div className="rounded-xl bg-white shadow-sm ring-1 ring-slate-100 overflow-hidden flex flex-col">
        <div className="border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
          <h3 className="text-lg font-semibold text-slate-900">Registered Teachers</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search teachers..." 
              className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium">Username</th>
                <th className="px-6 py-4 font-medium">Password</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {teachers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No teachers created yet.
                  </td>
                </tr>
              ) : (
                teachers.map((teacher) => (
                  <tr key={teacher.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                          {teacher?.name ? teacher.name.charAt(0).toUpperCase() : 'T'}
                        </div>
                        {teacher?.name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <BookOpen className="h-4 w-4 text-slate-400" />
                        {teacher.className}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <GraduationCap className="h-4 w-4 text-slate-400" />
                        {teacher.username}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Key className="h-4 w-4 text-slate-400" />
                        {teacher.password}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => openEditForm(teacher)}
                          className="text-slate-400 hover:text-blue-500 transition-colors p-2 rounded-lg hover:bg-blue-50"
                          title="Edit Teacher"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => confirmDelete(teacher.id)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                          title="Delete Teacher"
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
      </div>
      {/* Delete Confirmation Modal */}
      {teacherToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Delete Teacher Account</h3>
            <p className="text-slate-500 mb-6 text-sm">
              Are you sure you want to delete this teacher? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setTeacherToDelete(null)}
                className="px-4 py-2 rounded-lg font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors w-full"
              >
                Cancel
              </button>
              <button
                onClick={executeDelete}
                className="px-4 py-2 rounded-lg font-medium text-white bg-red-600 hover:bg-red-700 transition-colors w-full"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

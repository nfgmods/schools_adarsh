import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Users, User as UserIcon, Plus, Search, Mail, BookOpen, Key, Trash2, Edit2, AlertCircle } from "lucide-react";
import { getStudents, createStudent, deleteStudent, updateStudent } from "../../lib/auth";
import type { User } from "../../lib/auth";

export default function AdminStudents() {
  const [students, setStudents] = useState<User[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editStudentId, setEditStudentId] = useState<string | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<string | null>(null);
  
  // Form State
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [className, setClassName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setStudents(await getStudents());
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name || !username || !password || !className) {
      setError("All fields are required");
      return;
    }

    try {
      if (editStudentId) {
        await updateStudent(editStudentId, { name, username, password, className });
        setSuccess("Student updated successfully!");
      } else {
        await createStudent({ name, username, password, className });
        setSuccess("Student created successfully!");
      }
      setName("");
      setUsername("");
      setPassword("");
      setClassName("");
      setEditStudentId(null);
      loadStudents();
      setTimeout(() => {
        setShowAddForm(false);
        setSuccess("");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Failed to save student");
    }
  };

  const openEditForm = (student: User) => {
    setEditStudentId(student.id);
    setName(student.name || "");
    setUsername(student.username || "");
    setPassword(student.password || "");
    setClassName(student.className || "");
    setShowAddForm(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditStudentId(null);
    setName("");
    setUsername("");
    setPassword("");
    setClassName("");
    setError("");
    setSuccess("");
  };

  const confirmDelete = (id: string) => {
    setStudentToDelete(id);
  };

  const executeDelete = async () => {
    if (studentToDelete) {
      await deleteStudent(studentToDelete);
      loadStudents();
      setStudentToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Management</h1>
          <p className="text-sm text-slate-500 mt-1">Manage student accounts and credentials.</p>
        </div>
        <button
          onClick={() => showAddForm ? handleCancel() : setShowAddForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
        >
          {showAddForm ? "Cancel" : <><Plus className="h-4 w-4" /> Add New Student</>}
        </button>
      </div>

      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-100"
        >
          <div className="mb-6 border-b border-slate-100 pb-4">
            <h3 className="text-lg font-semibold text-slate-900">{editStudentId ? 'Edit Student Account' : 'Create Student Account'}</h3>
            <p className="text-sm text-slate-500">The student can use these credentials to log into their dashboard.</p>
          </div>

          <form onSubmit={handleAddStudent} className="space-y-4 max-w-2xl">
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
                  placeholder="e.g. John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Class/Grade</label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full rounded-lg border-slate-200 py-2 px-3 text-sm focus:ring-blue-500 focus:border-blue-500 ring-1 ring-slate-200"
                  placeholder="e.g. Grade 10-A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-lg border-slate-200 py-2 px-3 text-sm focus:ring-blue-500 focus:border-blue-500 ring-1 ring-slate-200"
                  placeholder="e.g. john1001"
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
                {editStudentId ? 'Save Changes' : 'Create Student'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Students List */}
      <div className="rounded-xl bg-white shadow-sm ring-1 ring-slate-100 overflow-hidden flex flex-col">
        <div className="border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
          <h3 className="text-lg font-semibold text-slate-900">Enrolled Students</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search students..." 
              className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Class</th>
                <th className="px-6 py-4 font-medium">Username</th>
                <th className="px-6 py-4 font-medium">Password</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No students created yet.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
                          {student?.name ? student.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        {student?.name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4">{student.className}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <UserIcon className="h-4 w-4 text-slate-400" />
                        {student.username}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Key className="h-4 w-4 text-slate-400" />
                        {student.password}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => openEditForm(student)}
                          className="text-slate-400 hover:text-blue-500 transition-colors p-2 rounded-lg hover:bg-blue-50"
                          title="Edit Student"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => confirmDelete(student.id)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                          title="Delete Student"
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
      {studentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Delete Student Account</h3>
            <p className="text-slate-500 mb-6 text-sm">
              Are you sure you want to delete this student? This action cannot be undone and will remove all their data.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setStudentToDelete(null)}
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

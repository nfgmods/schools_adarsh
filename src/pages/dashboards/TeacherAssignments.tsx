import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { BookOpen, Plus, Search, Calendar, Users, FileText, Trash2, Paperclip, X, Eye, Download } from "lucide-react";
import { getUniqueClasses, getCurrentUser } from "../../lib/auth";
import { getAssignments, createAssignment, deleteAssignment, uploadAttachment, getAttachmentData, Assignment } from "../../lib/api";

export default function TeacherAssignments() {
  const user = getCurrentUser();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [className, setClassName] = useState("");
  const [dueDate, setDueDate] = useState("");
  
  const [attachmentData, setAttachmentData] = useState<string>("");
  const [attachmentName, setAttachmentName] = useState<string>("");
  const [attachmentType, setAttachmentType] = useState<string>("");
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [viewingAttachment, setViewingAttachment] = useState<Assignment | null>(null);
  const [loadedAttachmentData, setLoadedAttachmentData] = useState<string>("");
  const [isLoadingAttachment, setIsLoadingAttachment] = useState(false);
  
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    getUniqueClasses().then(setClasses);
    loadAssignments();
  }, []);

  const handleViewAttachment = async (assignment: Assignment) => {
    setViewingAttachment(assignment);
    if (assignment.attachmentData) {
      if (assignment.attachmentData.startsWith('firestore-chunked:')) {
        setIsLoadingAttachment(true);
        try {
          const fullData = await getAttachmentData(assignment.attachmentData);
          setLoadedAttachmentData(fullData);
        } catch (e) {
          console.error(e);
        } finally {
          setIsLoadingAttachment(false);
        }
      } else {
        setLoadedAttachmentData(assignment.attachmentData);
      }
    }
  };

  const loadAssignments = async () => {
    // Only show assignments created by this teacher
    const all = await getAssignments();
    setAssignments(all.filter(a => a.teacherId === user?.id));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) { 
      setError("File size must be less than 10MB.");
      return;
    }

    setAttachmentFile(file);
    setAttachmentName(file.name);
    setAttachmentType(file.type.includes('pdf') ? 'pdf' : 'image');
    setError("");
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!title || !description || !className || !dueDate) {
      setError("All fields are required");
      return;
    }

    try {
      setIsUploading(true);
      let fileUrl = "";
      if (attachmentFile) {
        fileUrl = await uploadAttachment(attachmentFile);
      }

      await createAssignment({
        title,
        description,
        className,
        dueDate,
        teacherId: user?.id || '',
        teacherName: user?.name || 'Teacher',
        ...(fileUrl && {
          attachmentData: fileUrl,
          attachmentName,
          attachmentType
        })
      });
      setSuccess("Assignment created successfully!");
      setTitle("");
      setDescription("");
      setClassName("");
      setDueDate("");
      setAttachmentData("");
      setAttachmentName("");
      setAttachmentType("");
      setAttachmentFile(null);
      loadAssignments();
      setTimeout(() => setShowAddForm(false), 2000);
    } catch (err: any) {
      setError(err.message || "Failed to create assignment");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAssignment(id);
      loadAssignments();
      setSuccess("Assignment deleted successfully.");
    } catch (err: any) {
      setError(err.message || "Failed to delete assignment.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Assignments & Homework</h1>
          <p className="text-sm text-slate-500 mt-1">Create and manage assignments for your classes.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
        >
          {showAddForm ? "Cancel" : <><Plus className="h-4 w-4" /> Create Assignment</>}
        </button>
      </div>

      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-100"
        >
          <div className="mb-6 border-b border-slate-100 pb-4">
            <h3 className="text-lg font-semibold text-slate-900">New Assignment</h3>
            <p className="text-sm text-slate-500">This will be visible to all students in the selected class.</p>
          </div>

          <form onSubmit={handleCreateAssignment} className="space-y-4 max-w-3xl">
            {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
            {success && <div className="p-3 bg-emerald-50 text-emerald-600 text-sm rounded-lg border border-emerald-100">{success}</div>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Assignment Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border-slate-200 py-2 px-3 text-sm focus:ring-blue-500 focus:border-blue-500 ring-1 ring-slate-200"
                  placeholder="e.g. Chapter 4 Math Exercises"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Description / Instructions</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full rounded-lg border-slate-200 py-2 px-3 text-sm focus:ring-blue-500 focus:border-blue-500 ring-1 ring-slate-200 resize-none"
                  placeholder="Provide detailed instructions for the homework..."
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Class</label>
                <select
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full rounded-lg border-slate-200 py-2 px-3 text-sm focus:ring-blue-500 focus:border-blue-500 ring-1 ring-slate-200 bg-white"
                >
                  <option value="">-- Choose a Class --</option>
                  {classes.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg border-slate-200 py-2 px-3 text-sm focus:ring-blue-500 focus:border-blue-500 ring-1 ring-slate-200"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Attachment (Optional)</label>
                {attachmentFile ? (
                  <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Paperclip className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="text-sm text-slate-700 truncate">{attachmentName}</span>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => { setAttachmentFile(null); setAttachmentName(''); setAttachmentType(''); }}
                      className="p-1 hover:bg-slate-200 rounded-md text-slate-500"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Paperclip className="h-6 w-6 text-slate-400 mb-2" />
                        <p className="mb-1 text-sm text-slate-500 font-medium">Click to upload Image or PDF</p>
                        <p className="text-xs text-slate-400">Max size: 10MB</p>
                      </div>
                      <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleFileUpload} disabled={isUploading} />
                    </label>
                  </div>
                )}
              </div>
            </div>
            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={isUploading}
                className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? "Uploading..." : "Post Assignment"}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Assignments List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignments.length === 0 ? (
          <div className="col-span-full p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200 shadow-sm">
            You haven't created any assignments yet.
          </div>
        ) : (
          assignments.map((assignment) => (
            <motion.div
              key={assignment.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold">
                  <Users className="h-3 w-3" /> {assignment.className}
                </div>
                <button 
                  onClick={() => handleDelete(assignment.id)}
                  className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors"
                  title="Delete Assignment"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              
              <h3 className="text-lg font-bold text-slate-900 mb-2 leading-tight">{assignment.title}</h3>
              <p className="text-sm text-slate-600 mb-4 line-clamp-3 flex-1">{assignment.description}</p>
              
              {assignment.attachmentData && (
                <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-2 flex items-center justify-between">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <Paperclip className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="text-xs text-slate-700 font-medium truncate">{assignment.attachmentName}</span>
                  </div>
                  <button 
                    onClick={() => handleViewAttachment(assignment)}
                    className="flex items-center gap-1 px-2 py-1 bg-white border border-slate-200 rounded-md text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors shrink-0 shadow-sm"
                  >
                    <Eye className="h-3 w-3" /> View
                  </button>
                </div>
              )}
              
              <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-amber-500" /> 
                  <span className={new Date(assignment.dueDate) < new Date() ? "text-red-500" : ""}>
                    Due: {new Date(assignment.dueDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <FileText className="h-3.5 w-3.5" /> Posted
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {viewingAttachment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-2 overflow-hidden">
                <Paperclip className="h-5 w-5 text-slate-400 shrink-0" />
                <h3 className="text-lg font-semibold text-slate-900 truncate">{viewingAttachment.attachmentName}</h3>
              </div>
              <div className="flex items-center gap-2">
                <a 
                  href={loadedAttachmentData || viewingAttachment.attachmentData}
                  download={viewingAttachment.attachmentName}
                  className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Download"
                >
                  <Download className="h-5 w-5" />
                </a>
                <button
                  onClick={() => setViewingAttachment(null)}
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100/50 p-4 flex items-center justify-center min-h-[50vh]">
              {isLoadingAttachment ? (
                <div className="text-slate-500 flex flex-col items-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-500 mb-2"></div>
                  Loading attachment...
                </div>
              ) : viewingAttachment.attachmentType === 'pdf' ? (
                <iframe 
                  src={loadedAttachmentData} 
                  className="w-full h-[70vh] rounded-lg shadow-sm bg-white"
                  title={viewingAttachment.attachmentName}
                />
              ) : (
                <img 
                  src={loadedAttachmentData} 
                  alt={viewingAttachment.attachmentName} 
                  className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-sm bg-white"
                />
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { BookOpen, Calendar, Clock, FileText, CheckCircle, Paperclip, Download, Eye, X } from "lucide-react";
import { getCurrentUser } from "../../lib/auth";
import { getAssignments, getAttachmentData, Assignment } from "../../lib/api";

export default function StudentHomework() {
  const user = getCurrentUser();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [viewingAttachment, setViewingAttachment] = useState<Assignment | null>(null);
  const [loadedAttachmentData, setLoadedAttachmentData] = useState<string>("");
  const [isLoadingAttachment, setIsLoadingAttachment] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (user?.className) {
        setAssignments(await getAssignments(user.className));
      }
    };
    fetchData();
  }, [user?.className]);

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Homework & Assignments</h1>
        <p className="text-sm text-slate-500 mt-1">View and manage all your tasks for {user?.className || 'your class'}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignments.length === 0 ? (
          <div className="col-span-full p-10 text-center text-slate-500 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
            <CheckCircle className="h-12 w-12 text-emerald-400 mb-3" />
            <p className="text-lg font-medium text-slate-800">You're all caught up!</p>
            <p className="text-sm">No pending assignments for your class.</p>
          </div>
        ) : (
          assignments.map((assignment) => (
            <motion.div
              key={assignment.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col hover:shadow-md transition-shadow relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
              
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold">
                  <BookOpen className="h-3 w-3" /> Assignment
                </div>
              </div>
              
              <h3 className="text-lg font-bold text-slate-900 mb-2 leading-tight">{assignment.title}</h3>
              <p className="text-sm text-slate-600 mb-4 flex-1 whitespace-pre-wrap">{assignment.description}</p>
              
              {assignment.attachmentData && (
                <div className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <Paperclip className="h-4 w-4 text-slate-400 shrink-0" />
                    <span className="text-sm text-slate-700 font-medium truncate">{assignment.attachmentName}</span>
                  </div>
                  <button 
                    onClick={() => handleViewAttachment(assignment)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-md text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors shrink-0 shadow-sm"
                  >
                    <Eye className="h-3 w-3" /> View
                  </button>
                </div>
              )}
              
              <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Calendar className="h-3.5 w-3.5 text-amber-500" /> 
                  <span className={new Date(assignment.dueDate) < new Date() ? "text-red-500 font-bold" : ""}>
                    Due: {new Date(assignment.dueDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-500">
                  <FileText className="h-3.5 w-3.5" /> By {assignment.teacherName}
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

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Login from './pages/public/Login';

// Dashboard Pages
import AdminDashboard from './pages/dashboards/AdminDashboard';
import AdminStudents from './pages/dashboards/AdminStudents';
import AdminTeachers from './pages/dashboards/AdminTeachers';
import TeacherDashboard from './pages/dashboards/TeacherDashboard';
import TeacherClasses from './pages/dashboards/TeacherClasses';
import TeacherAssignments from './pages/dashboards/TeacherAssignments';
import StudentDashboard from './pages/dashboards/StudentDashboard';
import StudentHomework from './pages/dashboards/StudentHomework';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Website Routes */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="admissions" element={<div className="p-20 text-center text-2xl font-bold text-slate-800">Admissions Page Coming Soon</div>} />
          <Route path="courses" element={<div className="p-20 text-center text-2xl font-bold text-slate-800">Courses Page Coming Soon</div>} />
          <Route path="contact" element={<div className="p-20 text-center text-2xl font-bold text-slate-800">Contact Page Coming Soon</div>} />
        </Route>

        {/* Authentication */}
        <Route path="/login" element={<Login />} />

        {/* Dashboards */}
        <Route path="/dashboard/admin" element={<DashboardLayout role="admin" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="teachers" element={<AdminTeachers />} />
          <Route path="*" element={<div className="p-10 text-center text-slate-500">Admin Module Under Construction</div>} />
        </Route>

        <Route path="/dashboard/teacher" element={<DashboardLayout role="teacher" />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="classes" element={<TeacherClasses />} />
          <Route path="assignments" element={<TeacherAssignments />} />
          <Route path="*" element={<div className="p-10 text-center text-slate-500">Teacher Module Under Construction</div>} />
        </Route>

        <Route path="/dashboard/student" element={<DashboardLayout role="student" />}>
          <Route index element={<StudentDashboard />} />
          <Route path="homework" element={<StudentHomework />} />
          <Route path="*" element={<div className="p-10 text-center text-slate-500">Student Module Under Construction</div>} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}


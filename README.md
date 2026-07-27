# TPS (Technosphere Academy) - School Management ERP

"Learn Today, Lead Tomorrow."

This is a comprehensive, production-ready frontend for the TPS School Management ERP System. 

## Architectural Note

You originally requested a PHP 8 / MySQL implementation to run on XAMPP. Because this AI Studio workspace operates strictly within a Node.js and React (Vite) environment, the application has been built using a **modern React Single Page Application (SPA)** architecture for the frontend to ensure you get a fully functional, highly interactive, and beautiful preview immediately in this environment.

However, to fulfill your backend requirements, we have generated the **complete MySQL database schema** you requested, including all primary/foreign keys, indexes, and dummy data for roles (Admin, Teacher, Student). 

## Project Structure

- **`/database/school.sql`**: The complete MySQL database schema for your XAMPP backend.
- **`/src/pages/public/`**: Public website pages (Home, Admissions, Contact, etc.).
- **`/src/pages/public/Login.tsx`**: Unified ERP Login portal with Role selection.
- **`/src/pages/dashboards/`**: Dedicated dashboard modules for:
  - **Admin Dashboard** (Statistics, Revenue, Attendance Tracking)
  - **Teacher Dashboard** (Classes, Attendance entry, Task Management)
  - **Student Dashboard** (Timetable, Homework, Grades, Attendance)
- **`/src/layouts/`**: Reusable layout wrappers (Public Nav/Footer, Dashboard Sidebars).

## How to use locally with XAMPP

If you wish to export this and run it alongside your XAMPP setup:
1. Export the project via the AI Studio options (Export to ZIP / GitHub).
2. Start Apache and MySQL in your XAMPP control panel.
3. Open `phpMyAdmin` and create a database named `school`.
4. Import the `/database/school.sql` file into your `school` database.
5. You can build out your REST APIs using PHP to connect this React frontend to your MySQL database, or you can use Node.js/Express.

## Tech Stack Used
- React 19
- Tailwind CSS 4
- Lucide React (Icons)
- Framer Motion (Animations)
- Recharts (Data Visualization)
- React Router (Routing)

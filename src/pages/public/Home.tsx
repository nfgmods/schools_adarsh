import { motion } from "motion/react";
import { ArrowRight, BookOpen, Users, Trophy, GraduationCap, Microscope, Palette, Globe, PlayCircle } from "lucide-react";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white pb-20 pt-24 sm:pt-32 lg:pb-28 lg:pt-40">
        <div className="absolute inset-0 overflow-hidden">
          {/* Simulated background pattern/image */}
          <div className="absolute -top-1/2 -right-1/2 w-[100%] h-[150%] bg-gradient-to-b from-blue-600/20 to-transparent rotate-12 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-slate-900 to-transparent" />
        </div>
        
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20 text-sm font-medium mb-6"
            >
              <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
              Admissions Open for 2026-27
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-8 leading-[1.1]"
            >
              Learn Today,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Lead Tomorrow.</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg sm:text-xl text-slate-300 mb-10 max-w-2xl leading-relaxed"
            >
              Technosphere Academy (TPS) provides a world-class international education that empowers students to discover their passion, develop critical skills, and become global leaders.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link
                to="/admissions"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all"
              >
                Apply Now <ArrowRight className="h-5 w-5" />
              </Link>
              <a
                href="#virtual-tour"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white/5 px-8 py-3.5 text-base font-semibold text-white ring-1 ring-inset ring-white/10 hover:bg-white/10 transition-all"
              >
                <PlayCircle className="h-5 w-5" /> Virtual Tour
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative -mt-12 z-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="rounded-2xl bg-white shadow-xl shadow-slate-200/50 ring-1 ring-slate-100 p-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 divide-x divide-slate-100">
            <div className="text-center px-4">
              <p className="text-4xl font-bold text-slate-900">25+</p>
              <p className="mt-2 text-sm font-medium text-slate-500">Years of Excellence</p>
            </div>
            <div className="text-center px-4">
              <p className="text-4xl font-bold text-slate-900">100%</p>
              <p className="mt-2 text-sm font-medium text-slate-500">College Acceptance</p>
            </div>
            <div className="text-center px-4">
              <p className="text-4xl font-bold text-slate-900">50+</p>
              <p className="mt-2 text-sm font-medium text-slate-500">Global Partners</p>
            </div>
            <div className="text-center px-4">
              <p className="text-4xl font-bold text-slate-900">12:1</p>
              <p className="mt-2 text-sm font-medium text-slate-500">Student-Teacher Ratio</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose TPS */}
      <section className="py-24 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Why Choose Technosphere Academy?</h2>
            <p className="mt-4 text-lg text-slate-600">
              We blend traditional values with modern methodology to create an environment where every student thrives.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Globe,
                title: "Global Curriculum",
                desc: "Internationally recognized syllabus designed to prepare students for top universities worldwide."
              },
              {
                icon: Microscope,
                title: "Advanced STEM Labs",
                desc: "State-of-the-art laboratories and maker spaces for hands-on scientific exploration."
              },
              {
                icon: Palette,
                title: "Arts & Culture",
                desc: "Comprehensive programs in visual arts, music, theater, and cultural studies."
              },
              {
                icon: Users,
                title: "Expert Faculty",
                desc: "Highly qualified educators dedicated to personalized mentorship and academic excellence."
              },
              {
                icon: Trophy,
                title: "Sports Excellence",
                desc: "Olympic-standard athletic facilities and professional coaching for holistic development."
              },
              {
                icon: GraduationCap,
                title: "Leadership Programs",
                desc: "Structured initiatives to build confidence, public speaking, and leadership skills."
              }
            ].map((feature, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-sm ring-1 ring-slate-100 hover:shadow-md transition-shadow"
              >
                <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center mb-6">
                  <feature.icon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl mb-6">
            Ready to shape your future?
          </h2>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Join the TPS family and give your child the foundation they need to succeed in a rapidly changing world.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/admissions"
              className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3.5 text-base font-semibold text-blue-600 shadow-sm hover:bg-blue-50 transition-colors"
            >
              Start Application
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-full bg-blue-700 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-blue-800 transition-colors"
            >
              Contact Admissions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

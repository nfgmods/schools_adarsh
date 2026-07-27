import { motion } from "motion/react";
import { Target, Eye, Shield, Users, BookOpen, GraduationCap, ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function About() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white py-24 sm:py-32">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-[50%] h-[100%] bg-blue-600/20 blur-3xl rounded-full translate-x-1/3 -translate-y-1/4" />
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-slate-900 to-transparent" />
        </div>
        
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6"
          >
            About <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">TPS</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto"
          >
            Technosphere Academy is a premier educational institution committed to nurturing the leaders of tomorrow through holistic and innovative learning.
          </motion.p>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-medium text-sm">
                <Target className="h-4 w-4" /> Our Mission
              </div>
              <h2 className="text-3xl font-bold text-slate-900 leading-tight">
                Empowering minds to shape the future
              </h2>
              <p className="text-slate-600 leading-relaxed text-lg">
                At Technosphere Academy (TPS), our mission is to provide a dynamic learning environment that fosters critical thinking, creativity, and character development. We strive to empower every student to achieve their highest academic and personal potential.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 font-medium text-sm">
                <Eye className="h-4 w-4" /> Our Vision
              </div>
              <h2 className="text-3xl font-bold text-slate-900 leading-tight">
                A global benchmark in modern education
              </h2>
              <p className="text-slate-600 leading-relaxed text-lg">
                We envision TPS as a globally recognized center of academic excellence where traditional values meet modern educational methodologies. We aim to produce socially responsible citizens who lead with integrity and innovation.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Principal's Message */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-50 rounded-3xl p-8 lg:p-12 ring-1 ring-slate-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-5">
              <BookOpen className="w-64 h-64 text-slate-900" />
            </div>
            <div className="relative z-10 max-w-3xl">
              <h2 className="text-3xl font-bold text-slate-900 mb-6">Message from the Principal</h2>
              <blockquote className="text-lg lg:text-xl text-slate-700 leading-relaxed italic mb-8">
                "Welcome to Technosphere Academy. Education is not just about academic excellence; it is about character building, instilling values, and preparing young minds for the real world. At TPS, we are dedicated to creating a safe, inclusive, and stimulating environment where every child feels valued and inspired to learn."
              </blockquote>
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-slate-300 flex items-center justify-center overflow-hidden">
                  <span className="text-xl font-bold text-slate-500">DR</span>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900">Dr. Rajesh Sharma</h4>
                  <p className="text-slate-500">Principal, Technosphere Academy</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Our Core Values</h2>
            <p className="mt-4 text-lg text-slate-600">The pillars that define our educational philosophy and institutional culture.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: GraduationCap, title: "Excellence", desc: "Pursuing the highest standards in academics and extracurriculars." },
              { icon: Shield, title: "Integrity", desc: "Fostering honesty, strong moral principles, and ethical behavior." },
              { icon: Users, title: "Inclusivity", desc: "Embracing diversity and creating a welcoming community for all." },
              { icon: Target, title: "Innovation", desc: "Encouraging creative problem-solving and adaptable thinking." }
            ].map((value, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white p-8 rounded-2xl shadow-sm ring-1 ring-slate-100 text-center hover:-translate-y-1 transition-transform"
              >
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-6">
                  <value.icon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-3">{value.title}</h3>
                <p className="text-slate-600 leading-relaxed">{value.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Location / Campus */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">Visit Our Campus</h2>
              <p className="text-slate-300 text-lg leading-relaxed mb-8">
                Located in the heart of Noida, our sprawling campus features state-of-the-art infrastructure, advanced laboratories, smart classrooms, and extensive sports facilities designed to provide a comprehensive learning experience.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="mt-1 bg-blue-600/20 p-2 rounded-lg text-blue-400">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">Technosphere Academy (TPS)</h4>
                    <p className="text-slate-400 mt-1">Noida Sec 93, Gejha SK2<br/>Uttar Pradesh, India</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-10">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
                >
                  Contact Us <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
            
            <div className="rounded-2xl overflow-hidden h-96 relative bg-slate-800 ring-1 ring-white/10">
              {/* Simulated Map / Campus Image placeholder */}
              <div className="absolute inset-0 bg-slate-800 flex items-center justify-center flex-col">
                <MapPin className="h-16 w-16 text-slate-600 mb-4" />
                <p className="text-slate-400 font-medium">Interactive Map / Campus Image</p>
                <p className="text-slate-500 text-sm mt-2">Noida Sec 93, Gejha SK2</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

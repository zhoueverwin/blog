
import React from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Calendar, Heart } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import ContactForm from "../components/about/ContactForm";

export default function About() {
  const [dialogOpen, setDialogOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="pt-24 pb-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-8 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face"
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="font-heading font-bold text-5xl lg:text-6xl mb-6">
              Hello, I'm Alex
            </h1>
            <p className="font-body text-xl lg:text-2xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Writer, thinker, and perpetual learner sharing insights on technology, 
              literature, and the intersection of ideas that shape our world.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main Story */}
            <div className="lg:col-span-2 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="prose prose-lg max-w-none"
              >
                <h2 className="font-heading font-bold text-3xl mb-6">My Story</h2>
                <div className="font-body text-gray-700 leading-relaxed space-y-6">
                  <p>
                    Welcome to my corner of the internet. I'm a passionate writer and technologist 
                    who believes in the power of ideas to transform how we think and work. My journey 
                    started with a curiosity about how things work and evolved into a deep appreciation 
                    for the stories that connect us all.
                  </p>
                  
                  <p>
                    Through this blog, I share my thoughts on emerging technologies, review books 
                    that have influenced my thinking, and explore ideas through conversations and 
                    podcasts. My goal is to create a space where complexity meets clarity, where 
                    difficult concepts become accessible, and where learning never stops.
                  </p>
                  
                  <p>
                    When I'm not writing, you'll find me exploring new cities, experimenting with 
                    new technologies, or diving deep into a good book. I believe that the best 
                    insights come from the intersection of different disciplines, and I try to 
                    bring that interdisciplinary approach to everything I write.
                  </p>
                  
                  <p>
                    I'm always interested in connecting with fellow thinkers, creators, and anyone 
                    who shares a passion for learning. Feel free to reach out if you'd like to 
                    discuss ideas, collaborate on projects, or simply say hello.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="font-heading font-bold text-2xl mb-6">What I Write About</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h4 className="font-heading font-semibold text-lg mb-3">Technology</h4>
                    <p className="font-body text-gray-600">
                      Exploring emerging trends, tools, and their impact on how we work and live.
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h4 className="font-heading font-semibold text-lg mb-3">Book Reviews</h4>
                    <p className="font-body text-gray-600">
                      Deep dives into books that challenge thinking and provide new perspectives.
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h4 className="font-heading font-semibold text-lg mb-3">Ideas & Insights</h4>
                    <p className="font-body text-gray-600">
                      Thoughts on creativity, productivity, and the intersection of disciplines.
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h4 className="font-heading font-semibold text-lg mb-3">Conversations</h4>
                    <p className="font-body text-gray-600">
                      Podcast recommendations and insights from meaningful discussions.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="bg-gray-50 rounded-2xl p-8"
              >
                <h3 className="font-heading font-bold text-xl mb-6">Quick Facts</h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <span className="font-body text-gray-700">San Francisco, CA</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span className="font-body text-gray-700">Writing since 2018</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Heart className="w-5 h-5 text-gray-400" />
                    <span className="font-body text-gray-700">Coffee enthusiast</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <span className="font-body text-gray-700">alex@example.com</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="bg-black text-white rounded-2xl p-8"
              >
                <h3 className="font-heading font-bold text-xl mb-4">Let's Connect</h3>
                <p className="font-body text-gray-300 mb-6 leading-relaxed">
                  Interested in collaborating or discussing ideas? I'd love to hear from you.
                </p>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <button className="bg-white text-black px-6 py-3 font-body font-semibold tracking-wide hover:bg-gray-100 transition-colors w-full">
                      Send Message
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-lg p-8">
                    <DialogHeader>
                      <DialogTitle className="font-heading text-2xl mb-4">Get In Touch</DialogTitle>
                    </DialogHeader>
                    <ContactForm setDialogOpen={setDialogOpen} />
                  </DialogContent>
                </Dialog>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="bg-gray-50 rounded-2xl p-8"
              >
                <h3 className="font-heading font-bold text-xl mb-4">Currently</h3>
                <div className="space-y-3 font-body text-gray-700">
                  <p><strong>Reading:</strong> "The Innovator's Dilemma"</p>
                  <p><strong>Learning:</strong> Machine Learning fundamentals</p>
                  <p><strong>Exploring:</strong> Sustainable technology</p>
                  <p><strong>Listening:</strong> "The Tim Ferriss Show"</p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

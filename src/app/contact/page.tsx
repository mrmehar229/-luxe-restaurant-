'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const contactSchema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  subject: z.string().min(3, 'Subject required'),
  message: z.string().min(10, 'Message must be at least 10 characters').max(1000),
});

type ContactForm = z.infer<typeof contactSchema>;

const INFO_ITEMS = [
  { icon: Phone, label: 'Phone', value: process.env.NEXT_PUBLIC_RESTAURANT_PHONE ?? '+92 300 123 4567', href: `tel:${process.env.NEXT_PUBLIC_RESTAURANT_PHONE}` },
  { icon: Mail, label: 'Email', value: process.env.NEXT_PUBLIC_RESTAURANT_EMAIL ?? 'hello@luxebistro.com', href: `mailto:${process.env.NEXT_PUBLIC_RESTAURANT_EMAIL}` },
  { icon: MapPin, label: 'Address', value: process.env.NEXT_PUBLIC_RESTAURANT_ADDRESS ?? '123 Gourmet Ave, Islamabad', href: '#' },
  { icon: Clock, label: 'Hours', value: process.env.NEXT_PUBLIC_RESTAURANT_HOURS ?? 'Mon–Sun: 12 PM – 11 PM', href: undefined },
];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactForm) => {
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setSubmitted(true);
        reset();
      } else {
        toast.error('Failed to send message. Please try again.');
      }
    } catch {
      toast.error('Something went wrong.');
    }
  };

  return (
    <div className="pt-[72px]">
      {/* Hero */}
      <div className="relative py-20 overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 bg-gradient-radial from-brand-500/5 via-transparent to-transparent" />
        <div className="container-custom text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-brand-400 font-body text-sm font-semibold uppercase tracking-widest mb-3">Get in Touch</p>
            <h1 className="font-display text-5xl md:text-6xl font-bold text-white mb-4">Contact Us</h1>
            <p className="text-white/50 font-body max-w-lg mx-auto">Whether you have a question, a reservation request, or just want to say hello — we'd love to hear from you.</p>
          </motion.div>
        </div>
      </div>

      <section className="section">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
            {/* Info Column */}
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="lg:col-span-2 space-y-5">
              <h2 className="font-display text-3xl font-bold text-white">Find Us</h2>
              <p className="text-white/50 font-body">Visit us in person or reach out — we're here to help, 7 days a week.</p>

              <div className="space-y-3">
                {INFO_ITEMS.map((item) => (
                  <div key={item.label} className="flex items-start gap-4 glass rounded-xl p-4 hover:border-white/[0.12] transition-all">
                    <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center shrink-0 shadow-brand">
                      <item.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white/40 text-xs font-body uppercase tracking-wider mb-0.5">{item.label}</p>
                      {item.href ? (
                        <a href={item.href} className="text-white font-body font-medium hover:text-brand-400 transition-colors text-sm">{item.value}</a>
                      ) : (
                        <p className="text-white font-body font-medium text-sm">{item.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* WhatsApp quick link */}
              <a
                href={`https://wa.me/${(process.env.NEXT_PUBLIC_RESTAURANT_WHATSAPP ?? '').replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-5 py-4 bg-[#25D366]/10 border border-[#25D366]/20 rounded-xl hover:bg-[#25D366]/20 transition-all group"
              >
                <div className="w-10 h-10 bg-[#25D366] rounded-xl flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-white font-body font-semibold text-sm">Chat on WhatsApp</p>
                  <p className="text-white/40 text-xs font-body">Usually replies within minutes</p>
                </div>
              </a>

              {/* Map embed placeholder */}
              <div className="rounded-2xl overflow-hidden h-48 bg-surface-200 border border-white/[0.06] flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="w-8 h-8 text-white/20 mx-auto mb-2" />
                  <p className="text-white/30 text-sm font-body">Google Maps Embed</p>
                  <p className="text-white/20 text-xs font-body mt-1">Set NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL</p>
                </div>
              </div>
            </motion.div>

            {/* Form Column */}
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="lg:col-span-3">
              {submitted ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card-glass text-center py-20">
                  <div className="w-20 h-20 brand-gradient rounded-full flex items-center justify-center mx-auto mb-6 shadow-brand-lg">
                    <CheckCircle2 className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="font-display text-3xl font-bold text-white mb-3">Message Sent!</h2>
                  <p className="text-white/60 font-body mb-6">Thank you for reaching out. Our team will get back to you within 24 hours.</p>
                  <button onClick={() => setSubmitted(false)} className="btn-glass">Send Another Message</button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="card-glass space-y-4">
                  <h2 className="font-display text-2xl font-bold text-white mb-2">Send a Message</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-glass">Your Name *</label>
                      <input {...register('name')} placeholder="Muhammad Ali" className={cn('input-glass', errors.name && 'border-red-500/40')} />
                      {errors.name && <p className="text-red-400 text-xs mt-1 font-body">{errors.name.message}</p>}
                    </div>
                    <div>
                      <label className="label-glass">Email *</label>
                      <input {...register('email')} type="email" placeholder="you@email.com" className={cn('input-glass', errors.email && 'border-red-500/40')} />
                      {errors.email && <p className="text-red-400 text-xs mt-1 font-body">{errors.email.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-glass">Phone (optional)</label>
                      <input {...register('phone')} placeholder="+92 300 1234567" className="input-glass" />
                    </div>
                    <div>
                      <label className="label-glass">Subject *</label>
                      <input {...register('subject')} placeholder="Reservation, Feedback..." className={cn('input-glass', errors.subject && 'border-red-500/40')} />
                      {errors.subject && <p className="text-red-400 text-xs mt-1 font-body">{errors.subject.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="label-glass">Message *</label>
                    <textarea {...register('message')} rows={6} placeholder="Tell us anything..." className={cn('input-glass resize-none', errors.message && 'border-red-500/40')} />
                    {errors.message && <p className="text-red-400 text-xs mt-1 font-body">{errors.message.message}</p>}
                  </div>

                  <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: isSubmitting ? 1 : 1.01 }} whileTap={{ scale: isSubmitting ? 1 : 0.99 }} className="btn-brand w-full justify-center py-3.5 text-base">
                    {isSubmitting ? (
                      <><Loader2 className="w-5 h-5 animate-spin" /> Sending…</>
                    ) : (
                      <><Send className="w-5 h-5" /> Send Message</>
                    )}
                  </motion.button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}

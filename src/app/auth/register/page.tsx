'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Phone, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

const registerSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^(\+92|0)[0-9]{10}$/, 'Enter a valid Pakistani phone number').optional().or(z.literal('')),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: { full_name: data.full_name, phone: data.phone },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) { toast.error(error.message); return; }

      toast.success('Account created! Please check your email to verify.');
      router.push('/auth/login');
    } catch {
      toast.error('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-surface py-12">
      <div className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full bg-brand-500/5 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md mx-4"
      >
        <div className="card-glass rounded-3xl overflow-hidden">
          <div className="h-1 brand-gradient" />
          <div className="p-8">
            <Link href="/" className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 brand-gradient rounded-2xl flex items-center justify-center shadow-brand">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-white">Luxe Bistro</p>
                <p className="text-white/40 text-xs font-body">Premium Dining</p>
              </div>
            </Link>

            <h1 className="font-display text-3xl font-bold text-white mb-2">Create Account</h1>
            <p className="text-white/50 font-body text-sm mb-8">Join us for exclusive offers and faster checkout</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label-glass">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input {...register('full_name')} placeholder="Muhammad Ali" className={cn('input-glass pl-11', errors.full_name && 'border-red-500/40')} />
                </div>
                {errors.full_name && <p className="text-red-400 text-xs mt-1 font-body">{errors.full_name.message}</p>}
              </div>

              <div>
                <label className="label-glass">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input {...register('email')} type="email" placeholder="you@email.com" className={cn('input-glass pl-11', errors.email && 'border-red-500/40')} />
                </div>
                {errors.email && <p className="text-red-400 text-xs mt-1 font-body">{errors.email.message}</p>}
              </div>

              <div>
                <label className="label-glass">Phone Number (optional)</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input {...register('phone')} placeholder="+92 300 1234567" className="input-glass pl-11" />
                </div>
                {errors.phone && <p className="text-red-400 text-xs mt-1 font-body">{errors.phone.message}</p>}
              </div>

              <div>
                <label className="label-glass">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="Min 8 chars, 1 uppercase, 1 number" className={cn('input-glass pl-11 pr-11', errors.password && 'border-red-500/40')} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1 font-body">{errors.password.message}</p>}
              </div>

              <div>
                <label className="label-glass">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input {...register('confirm_password')} type="password" placeholder="Re-enter your password" className={cn('input-glass pl-11', errors.confirm_password && 'border-red-500/40')} />
                </div>
                {errors.confirm_password && <p className="text-red-400 text-xs mt-1 font-body">{errors.confirm_password.message}</p>}
              </div>

              <motion.button type="submit" disabled={loading} whileHover={{ scale: loading ? 1 : 1.02 }} whileTap={{ scale: loading ? 1 : 0.98 }} className="btn-brand w-full py-3.5 justify-center text-base mt-2">
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Creating Account…</> : 'Create Account'}
              </motion.button>
            </form>

            <p className="text-center text-white/40 text-sm font-body mt-6">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-brand-400 hover:text-brand-300 transition-colors font-medium">Sign in</Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

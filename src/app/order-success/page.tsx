'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, MessageCircle, Package, Clock, ArrowRight, Home } from 'lucide-react';

export default function OrderSuccessPage() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order') ?? 'LB-XXXXXXXX';
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Simple confetti animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: { x: number; y: number; vx: number; vy: number; color: string; size: number; rotation: number; rotationSpeed: number }[] = [];
    const colors = ['#f94f14', '#fbbf24', '#ea580c', '#fb923c', '#fdba74', '#fff'];

    for (let i = 0; i < 120; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 5,
      });
    }

    let frame: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach((p) => {
        if (p.y < canvas.height + 20) {
          alive = true;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.05;
          p.rotation += p.rotationSpeed;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, 1 - p.y / canvas.height);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size / 2);
          ctx.restore();
        }
      });
      if (alive) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  const steps = [
    { icon: CheckCircle2, label: 'Order Placed', desc: 'Your order has been received', done: true },
    { icon: MessageCircle, label: 'Confirmation', desc: 'WhatsApp confirmation sent', done: true },
    { icon: Package, label: 'Preparing', desc: 'Kitchen is preparing your order', done: false },
    { icon: Clock, label: 'On its way', desc: 'Rider picking up your order', done: false },
  ];

  return (
    <div className="relative pt-[72px] min-h-screen flex items-center overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10" />

      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-brand-500/5 blur-3xl pointer-events-none" />

      <div className="container-custom py-16 relative z-20">
        <div className="max-w-2xl mx-auto text-center">
          {/* Success icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
            className="flex justify-center mb-8"
          >
            <div className="relative w-28 h-28 rounded-full brand-gradient flex items-center justify-center shadow-brand-lg">
              <CheckCircle2 className="w-14 h-14 text-white" />
              <div className="absolute inset-0 rounded-full brand-gradient animate-ping opacity-20" />
            </div>
          </motion.div>

          {/* Text */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h1 className="font-display text-5xl md:text-6xl font-bold text-white mb-4">
              Order Placed! 🎉
            </h1>
            <p className="text-white/60 font-body text-lg mb-3">
              Thank you! Your culinary experience is being prepared.
            </p>
            <div className="inline-flex items-center gap-2 glass px-6 py-3 rounded-full mb-8 border border-brand-500/20">
              <span className="text-white/50 font-body text-sm">Order Number:</span>
              <span className="text-brand-400 font-mono font-bold text-lg">{orderNumber}</span>
            </div>
          </motion.div>

          {/* WhatsApp CTA */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="glass rounded-2xl p-6 mb-8 border border-emerald-500/20 bg-emerald-500/5"
          >
            <div className="flex items-center gap-3 mb-3 justify-center">
              <div className="w-10 h-10 bg-[#25D366] rounded-xl flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="text-white font-body font-semibold">WhatsApp Confirmation</p>
                <p className="text-white/40 text-xs font-body">Opening WhatsApp to confirm your order…</p>
              </div>
            </div>
            <p className="text-white/50 text-sm font-body text-center mb-4">
              If WhatsApp didn't open automatically, click the button below to send your order details to our team.
            </p>
            <a
              href={`https://wa.me/${(process.env.NEXT_PUBLIC_RESTAURANT_WHATSAPP ?? '').replace(/[^\d]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-body font-semibold text-sm text-white bg-[#25D366] hover:bg-[#1ebe5d] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Open WhatsApp
            </a>
          </motion.div>

          {/* Order Steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="card-glass mb-8"
          >
            <h2 className="font-display text-xl font-bold text-white mb-6 text-left">Order Status</h2>
            <div className="space-y-4">
              {steps.map((s, i) => (
                <div key={s.label} className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${s.done ? 'brand-gradient shadow-brand' : 'glass border border-white/10'}`}>
                    <s.icon className={`w-5 h-5 ${s.done ? 'text-white' : 'text-white/30'}`} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className={`font-body font-semibold text-sm ${s.done ? 'text-white' : 'text-white/40'}`}>{s.label}</p>
                    <p className="text-white/30 text-xs font-body">{s.desc}</p>
                  </div>
                  {s.done && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7 + i * 0.1 }}>
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Estimated time */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="glass rounded-xl p-4 mb-8 flex items-center justify-center gap-3"
          >
            <Clock className="w-5 h-5 text-brand-400" />
            <p className="font-body text-white/70">
              Estimated delivery: <span className="text-white font-semibold">30–45 minutes</span>
            </p>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="flex flex-wrap gap-3 justify-center"
          >
            <Link href={`/track-order?order=${orderNumber}`}>
              <button className="btn-brand gap-2">
                Track Order <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <Link href="/">
              <button className="btn-glass gap-2">
                <Home className="w-4 h-4" /> Back to Home
              </button>
            </Link>
            <Link href="/menu">
              <button className="btn-glass gap-2">
                Order Again <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

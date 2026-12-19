import { motion } from 'framer-motion';

export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'pink', onClick }) {
  const isPink = accent === 'pink';
  return (
    <motion.div
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={`bg-white rounded-2xl border border-[#E5E2DC] p-5 transition-shadow hover:shadow-sm ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#666666]">{title}</p>
          <p className="font-display text-2xl font-bold text-[#090909] mt-1.5 tracking-tight">
            {value}
          </p>
        </div>
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isPink ? 'bg-[#F8C9DC]/50 text-[#FF3193]' : 'bg-[#2447E8]/10 text-[#2447E8]'
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p
        className={`text-xs font-medium mt-3 ${
          isPink ? 'text-[#FF3193]' : 'text-[#2447E8]'
        }`}
      >
        {subtitle}
      </p>
    </motion.div>
  );
}

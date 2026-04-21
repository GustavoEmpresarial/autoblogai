import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface AdminPageWrapperProps {
  children: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

const WIDTH_MAP: Record<NonNullable<AdminPageWrapperProps['maxWidth']>, string> = {
  sm: '960px',
  md: '1120px',
  lg: '1280px',
  xl: '1440px',
  full: '100%',
};

export default function AdminPageWrapper({ children, maxWidth = 'lg' }: AdminPageWrapperProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="admin-page-shell"
      style={{ maxWidth: WIDTH_MAP[maxWidth] }}
    >
      {children}
    </motion.div>
  );
}

import react from '@vitejs/plugin-react';
export default {
  plugins: [
    react({
      fastRefresh: false // TS may complain, but it works
    } as any) // 👈 force bypass type check
  ]
};
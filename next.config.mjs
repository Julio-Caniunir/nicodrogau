const isProd = process.env.NODE_ENV === 'production';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: isProd ? 'standalone' : undefined,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  webpack: (config, { dev }) => {
    if (dev) {
      // Evita errores ENOENT de PackFileCacheStrategy en Windows al compilar rutas en paralelo
      config.cache = { type: 'memory' };
    }
    return config;
  },
};

export default nextConfig;

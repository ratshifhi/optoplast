/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { 
    unoptimized: true,
    domains: ['demo.emmanuelshekinah.co.za', 'firebasestorage.googleapis.com'],
  },
  env: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'https://demo.emmanuelshekinah.co.za',
  },
  webpack: (config, { isServer, webpack }) => {
    // Fix for undici module parse error and Firebase Storage compatibility
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        undici: false,
      };
      
      // Ignore problematic modules on client side
      config.plugins.push(
        new webpack.IgnorePlugin({
          resourceRegExp: /^undici$/,
        }),
        new webpack.IgnorePlugin({
          resourceRegExp: /^@firebase\/storage$/,
        }),
        new webpack.IgnorePlugin({
          resourceRegExp: /^firebase\/storage$/,
        })
      );
    }
    
    // Add module rules to handle problematic files
    config.module.rules.push({
      test: /node_modules\/undici\/.*\.js$/,
      use: 'null-loader',
    });
    
    return config;
  },
};

module.exports = nextConfig;

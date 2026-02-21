/** @type {import('next').NextConfig} */
const nextConfig = {
    webpack: (config, { isServer }) => {
      if (!isServer) {
        config.module.rules.forEach((rule) => {
          if (rule.test && rule.test.toString().includes(".css")) {
            rule.use.forEach((loader) => {
              if (loader.loader && loader.loader.includes("css-loader")) {
                loader.options.sourceMap = false; // Disable CSS source maps
              }
            });
          }
        });
      }
      return config;
    },
    productionBrowserSourceMaps: false, // Disable all source maps in production
  };
  
  export default nextConfig;
  
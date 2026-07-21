/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    "@ebalangay/api-client",
    "@ebalangay/auth",
    "@ebalangay/config",
    "@ebalangay/constants",
    "@ebalangay/design-system",
    "@ebalangay/hooks",
    "@ebalangay/types",
    "@ebalangay/ui",
    "@ebalangay/utils",
    "@ebalangay/validation"
  ]
};

export default nextConfig;

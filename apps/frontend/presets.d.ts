declare module "@mp-lb/fssstack-testing/vitest/react" {
  const config: import("vitest/config").UserConfig;
  // The upstream preset exports its config as default.
  // eslint-disable-next-line import/no-default-export
  export default config;
}

declare module "*.module.css" {
  const classes: Record<string, string>;
  export default classes;
}

declare module "*.svg" {
  const src: string;
  export default src;
}

declare module "*.png" {
  const src: string;
  export default src;
}

// remplacé à la compilation par DefinePlugin (webpack.config.js)
declare const process: { env: { API_URL?: string; DEMO_MODE?: string } };
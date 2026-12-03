import path from "node:path";
import { fileURLToPath } from "node:url";

import CopyPlugin from "copy-webpack-plugin";
import "dotenv/config";
import ForkTsCheckerWebpackPlugin from "fork-ts-checker-webpack-plugin";
import HtmlWebpackPlugin from "html-webpack-plugin";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import webpack from "webpack";

const root = path.dirname(fileURLToPath(import.meta.url));
const apiUrl = process.env.API_URL ?? "/api";
const devApiTarget = process.env.DEV_API_TARGET ?? "http://localhost:8000";

export default (env, argv) => {
  const isProd = argv.mode === "production";
  const demo = Boolean(env && env.demo) || process.env.DEMO_MODE === "true";
  const styleLoader = isProd ? MiniCssExtractPlugin.loader : "style-loader";

  return {
    mode: isProd ? "production" : "development",
    entry: path.resolve(root, "src/main.tsx"),
    output: {
      path: path.resolve(root, "dist"),
      filename: isProd
        ? "assets/[name].[contenthash:8].js"
        : "assets/[name].js",
      chunkFilename: isProd
        ? "assets/[name].[contenthash:8].js"
        : "assets/[name].js",
      publicPath: "/",
      clean: true,
    },
    resolve: {
      extensions: [".tsx", ".ts", ".js"],
      alias: { "@": path.resolve(root, "src") },
    },
    devtool: isProd ? "source-map" : "eval-cheap-module-source-map",
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          use: {
            loader: "ts-loader",
            options: {
              transpileOnly: true,
              configFile: path.resolve(root, "tsconfig.app.json"),
              compilerOptions: { noEmit: false },
            },
          },
        },
        // CSS Modules : fichiers *.module.css
        {
          test: /\.module\.css$/,
          use: [
            styleLoader,
            {
              loader: "css-loader",
              options: {
                modules: {
                  namedExport: false,
                  exportLocalsConvention: "as-is",
                  localIdentName: isProd
                    ? "[hash:base64:6]"
                    : "[name]__[local]--[hash:base64:4]",
                },
              },
            },
          ],
        },

        {
          test: /\.css$/,
          exclude: /\.module\.css$/,
          use: [styleLoader, "css-loader"],
        },
        {
          test: /\.(png|jpe?g|gif|webp|svg|woff2?)$/i,
          type: "asset/resource",
          generator: { filename: "assets/[name].[hash:8][ext]" },
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: path.resolve(root, "public/index.html"),
      }),
      new CopyPlugin({
        patterns: [
          {
            from: path.resolve(root, "public"),
            to: ".",
            globOptions: { ignore: ["**/index.html"] },
          },
        ],
      }),
      new webpack.DefinePlugin({
        "process.env.API_URL": JSON.stringify(apiUrl),
        "process.env.DEMO_MODE": JSON.stringify(demo ? "true" : "false"),
      }),
      new ForkTsCheckerWebpackPlugin({
        typescript: { configFile: path.resolve(root, "tsconfig.app.json") },
      }),
      ...(isProd
        ? [
            new MiniCssExtractPlugin({
              filename: "assets/[name].[contenthash:8].css",
            }),
          ]
        : []),
    ],
    optimization: {
      splitChunks: {
        chunks: "all",
        cacheGroups: {
          three: {
            test: /[\\/]node_modules[\\/]three[\\/]/,
            name: "three",
            priority: 20,
          },
        },
      },
    },
    performance: { hints: false },
    devServer: {
      port: 5173,
      hot: true,
      historyApiFallback: true,
      compress: false,
      proxy: [
        {
          context: ["/api"],
          target: devApiTarget,
          changeOrigin: true,
          pathRewrite: { "^/api": "" },
        },
      ],
    },
  };
};

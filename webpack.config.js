const Fs = require("fs");
const Path = require("path");
const PugWebpackPlugin = require("./scripts/pug-webpack-plugin");
const BeautifyHtmlWebpackPlugin = require("./scripts/beautify-html-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const { CleanWebpackPlugin } = require("clean-webpack-plugin");

const opts = {
  rootDir: process.cwd(),
  devBuild: process.env.NODE_ENV !== "production",
};

// PUG
const PAGES_DIR = Path.resolve(__dirname, "src", "view", "pages");

// Plugins (src/plugins/{name}/{name}.js)
const PLUGINS_DIR = Path.resolve(__dirname, "src", "plugins");
const getPluginEntries = () => {
  const entries = {};
  if (!Fs.existsSync(PLUGINS_DIR)) return entries;

  for (const entry of Fs.readdirSync(PLUGINS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const entryFile = Path.join(PLUGINS_DIR, entry.name, `${entry.name}.js`);
    if (Fs.existsSync(entryFile)) {
      entries[`plugin/${entry.name}`] = entryFile;
    }
  }

  return entries;
};

module.exports = {
  entry: {
    app: "./src/js/app.js",
    ...getPluginEntries(),
  },
  mode: process.env.NODE_ENV === "production" ? "production" : "development",
  devtool:
    process.env.NODE_ENV === "production" ? "source-map" : "inline-source-map",
  output: {
    path: Path.join(opts.rootDir, "dist"),
    pathinfo: opts.devBuild,
    filename: (pathData) => {
      const name = pathData.chunk.name;
      if (name && name.startsWith("plugin/")) {
        const pluginName = name.slice("plugin/".length);
        return `assets/plugin/${pluginName}/${pluginName}.js`;
      }
      return "assets/js/[name].js";
    },
    chunkFilename: "assets/js/[name].js",
  },
  performance: { hints: false },
  optimization: {
    minimizer: [
      new TerserPlugin({
        parallel: true,
        terserOptions: {
          ecma: 6,
        },
      }),
      new CssMinimizerPlugin({}),
    ],
    runtimeChunk: false,
  },
  plugins: [
    // DELETE
    new CleanWebpackPlugin(),
    // Extract css files to separate bundle
    new MiniCssExtractPlugin({
      filename: (pathData) => {
        const name = pathData.chunk.name;
        if (name && name.startsWith("plugin/")) {
          const pluginName = name.slice("plugin/".length);
          return `assets/plugin/${pluginName}/${pluginName}.css`;
        }
        return "assets/css/[name].css";
      },
      chunkFilename: "assets/css/[name].css",
    }),
    // Copy fonts and images to dist/assets
    new CopyWebpackPlugin({
      patterns: [
        { from: "src/fonts", to: "assets/fonts" },
        { from: "src/img", to: "assets/img" },
      ],
    }),
    // Compilar paginas .pug
    new PugWebpackPlugin({
      pagesDir: PAGES_DIR,
      pugOptions: {
        pretty: "\t",
      },
    }),
    // Beautify HTML
    new BeautifyHtmlWebpackPlugin({
      endWithNewline: true,
      extraLinersBeforeComments: true,
    }),
  ],
  module: {
    rules: [
      // Babel-loader
      {
        test: /\.js$/,
        exclude: /(node_modules)/,
        use: {
          loader: "babel-loader",
          options: {
            cacheDirectory: true,
          },
        },
      },
      // Css-loader & sass-loader
      {
        test: /\.(sa|sc|c)ss$/,
        use: [
          MiniCssExtractPlugin.loader,
          "css-loader",
          "postcss-loader",
          {
            loader: "sass-loader",
            options: {
              sassOptions: {
                quietDeps: true,
                silenceDeprecations: [
                  "import",
                  "global-builtin",
                  "color-functions",
                  "if-function",
                ],
              },
            },
          },
        ],
      },
      // Load fonts
      {
        test: /\.(woff(2)?|ttf|eot|svg)(\?v=\d+\.\d+\.\d+)?$/,
        type: "asset/resource",
        generator: {
          filename: "assets/fonts/[name][ext]",
        },
      },
      // Load images
      {
        test: /\.(png|jpg|jpeg|gif)(\?v=\d+\.\d+\.\d+)?$/,
        type: "asset/resource",
        generator: {
          filename: "assets/img/[name][ext]",
        },
      },
    ],
  },
  resolve: {
    extensions: [".js", ".scss"],
    modules: ["node_modules"],
    alias: {
      request$: "xhr",
    },
  },
  devServer: {
    static: {
      directory: Path.join(__dirname, "dist"),
    },
    watchFiles: ["src/**/*"],
    compress: true,
    port: 6970,
    // open: {
    //   app: {
    //     name: "firefox",
    //   },
    // },
    open: true,
    liveReload: true,
  },
};

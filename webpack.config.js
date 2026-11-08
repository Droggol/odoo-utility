const path = require('path');
const webpack = require('webpack');

const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

// Firefox uses the same manifest with these keys replaced.
const FIREFOX_MANIFEST = {
  background: { scripts: ['background.js'] },
  offline_enabled: undefined,
  browser_specific_settings: {
    gecko: {
      id: 'odoo-utility@droggol.com',
      strict_min_version: '128.0', // scripting.executeScript({ world: "MAIN" })
      data_collection_permissions: { required: ['none'] }, // once published, every later version needs this key
    },
  },
};

module.exports = (env, argv) => {
  const isFirefox = env.browser === 'firefox';

  return {
    entry: {
      background: './src/background.js',
      popup: './src/popup/index.jsx',
      options: './src/options/index.jsx',
      quickLogin: './src/content/quickLogin.js',
      odooshSync: './src/content/odooshSync.js',
      reportHtml: './src/content/reportHtml.js',
      reportHtmlButtons: './src/content/reportHtmlButtons.js',
      inspectorButton: './src/content/inspectorButton.js',
      inspector: './src/inspector/index.jsx', // injected into Odoo pages on demand
    },
    output: {
      path: path.resolve(__dirname, 'build'),
      filename: '[name].js',
      clean: true,
    },
    resolve: {
      extensions: ['.jsx', '.js'],
    },
    module: {
      rules: [
        {
          test: /\.(jsx|js)$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: [
                ['@babel/preset-env', { targets: 'chrome >= 110, firefox >= 128' }],
                ['@babel/preset-react', { runtime: 'automatic' }],
              ],
            },
          },
        },
        {
          test: /\.css$/i,
          oneOf: [
            // `import css from "./x.css?inline"` gives the CSS as a string (used inside the Shadow DOM).
            { resourceQuery: /inline/, use: [{ loader: 'css-loader', options: { exportType: 'string', importLoaders: 1 } }, 'postcss-loader'] },
            { use: [MiniCssExtractPlugin.loader, 'css-loader', 'postcss-loader'] },
          ],
        },
        // `import font from "./x.ttf?inline"` gives the font as a data URL.
        { test: /\.ttf$/, resourceQuery: /inline/, type: 'asset/inline' },
      ],
    },
    plugins: [
      new webpack.DefinePlugin({
        __REACT_DEVTOOLS_GLOBAL_HOOK__: '({ isDisabled: true })',
      }),
      new MiniCssExtractPlugin({ filename: '[name].css' }),
      new HtmlWebpackPlugin({ filename: 'popup.html', template: 'src/popup/popup.html', chunks: ['popup'] }),
      new HtmlWebpackPlugin({ filename: 'options.html', template: 'src/options/options.html', chunks: ['options'] }),
      new CopyWebpackPlugin({
        patterns: [
          {
            from: 'src/manifest.json',
            transform: content => {
              const manifest = JSON.parse(content);
              return JSON.stringify(isFirefox ? { ...manifest, ...FIREFOX_MANIFEST } : manifest, null, 4);
            },
          },
          // The screenshots and cover are for the stores only.
          { from: 'src/media', to: 'media', globOptions: { ignore: ['**/.DS_Store', '**/screenshots/**', '**/cover.png'] } },
        ],
      }),
    ],
    mode: argv.mode === 'production' ? 'production' : 'development',
    devtool: false,
    performance: { hints: false }, // its size limits are for websites
  };
};

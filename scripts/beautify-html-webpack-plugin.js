class BeautifyHtmlWebpackPlugin {
  constructor(options = {}) {
    this.endWithNewline = options.endWithNewline !== false;
    this.extraLinersBeforeComments =
      options.extraLinersBeforeComments !== false;
  }

  format(html) {
    let output = html.replace(/\r\n?/g, "\n").replace(/^\n+/, "");

    if (this.extraLinersBeforeComments) {
      output = output.replace(/([^\n])\n([ \t]*<!--)/g, "$1\n\n$2");
    }

    output = output.replace(/[ \t]+$/gm, "");

    if (this.endWithNewline) {
      output = output.replace(/\n*$/, "\n");
    }

    return output;
  }

  apply(compiler) {
    const pluginName = "BeautifyHtmlWebpackPlugin";
    const { Compilation, sources } = compiler.webpack;

    compiler.hooks.thisCompilation.tap(pluginName, (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: pluginName,
          stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_INLINE,
        },
        (assets) => {
          for (const assetName of Object.keys(assets)) {
            if (!assetName.endsWith(".html")) continue;

            const source = assets[assetName].source().toString();
            const formatted = this.format(source);
            compilation.updateAsset(
              assetName,
              new sources.RawSource(formatted)
            );
          }
        }
      );
    });
  }
}

module.exports = BeautifyHtmlWebpackPlugin;

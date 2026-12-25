const fs = require("fs");
const path = require("path");
const pug = require("pug");

class PugWebpackPlugin {
  constructor(options = {}) {
    this.pagesDir = options.pagesDir;
    this.flatten = options.flatten !== false;
    this.pugOptions = {
      pretty: "\t",
      ...options.pugOptions,
    };
    this.locals = options.locals || {};
  }

  collectPages(dir, compilation, result = []) {
    compilation.contextDependencies.add(dir);

    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        this.collectPages(fullPath, compilation, result);
      } else if (entry.isFile() && entry.name.endsWith(".pug")) {
        result.push(fullPath);
      }
    }

    return result;
  }

  apply(compiler) {
    const pluginName = "PugWebpackPlugin";
    const { Compilation, sources, WebpackError } = compiler.webpack;

    compiler.hooks.thisCompilation.tap(pluginName, (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: pluginName,
          stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL,
        },
        () => {
          if (!this.pagesDir || !fs.existsSync(this.pagesDir)) {
            compilation.errors.push(
              new WebpackError(
                `${pluginName}: pagesDir not found (${this.pagesDir})`
              )
            );
            return;
          }

          const pages = this.collectPages(this.pagesDir, compilation);

          for (const templatePath of pages) {
            compilation.fileDependencies.add(templatePath);
            const relPath = path.relative(this.pagesDir, templatePath);

            try {
              const compiled = pug.compileFile(templatePath, this.pugOptions);

              if (Array.isArray(compiled.dependencies)) {
                for (const dep of compiled.dependencies) {
                  compilation.fileDependencies.add(dep);
                }
              }

              const html = compiled(this.locals);
              const outputName = (
                this.flatten ? path.basename(templatePath) : relPath
              )
                .replace(/\\/g, "/")
                .replace(/\.pug$/, ".html");

              compilation.emitAsset(outputName, new sources.RawSource(html));
            } catch (error) {
              compilation.errors.push(
                new WebpackError(
                  `${pluginName} (${relPath}): ${error.message || error}`
                )
              );
            }
          }
        }
      );
    });
  }
}

module.exports = PugWebpackPlugin;

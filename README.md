# tree-sitter-vcl

[![CI](https://github.com/ntsk/tree-sitter-vcl/actions/workflows/ci.yml/badge.svg)](https://github.com/ntsk/tree-sitter-vcl/actions/workflows/ci.yml)
[![crates.io](https://img.shields.io/badge/crates.io-tree--sitter--vcl-orange?logo=rust)](https://crates.io/crates/tree-sitter-vcl)
[![nixpkgs](https://img.shields.io/badge/nixpkgs-tree--sitter--vcl-blue?logo=nixos&logoColor=white)](https://search.nixos.org/packages?buckets={%22package_attr_set%22:[],%22package_license_set%22:[],%22package_maintainers_set%22:[%22ntsk%22],%22package_teams_set%22:[],%22package_platforms%22:[]}&channel=unstable&query=tree-sitter-vcl)

Varnish Configuration Language grammar for [tree-sitter](https://github.com/tree-sitter/tree-sitter).

The grammar targets VCL as implemented by [Varnish Cache](https://varnish-cache.org/). Fastly's VCL dialect is not supported.

## Usage

### Neovim

Requires Neovim 0.11+ and a C compiler.

With [lazy.nvim](https://github.com/folke/lazy.nvim), add a plugin spec file such as `~/.config/nvim/lua/plugins/vcl.lua`:

```lua
return {
  "ntsk/tree-sitter-vcl",
}
```

If you pass your plugin list directly to `require("lazy").setup()` instead, add the entry there:

```lua
require("lazy").setup({
  { "ntsk/tree-sitter-vcl" },
})
```

No further configuration is needed. lazy.nvim runs `build.lua` on install and update, which compiles the parser and makes the queries available to Neovim. `*.vcl` files are then detected and highlighted automatically.

With any other plugin manager, add `ntsk/tree-sitter-vcl` as a plugin and run the build script in the plugin's directory after installing or updating it:

```sh
nvim -l build.lua
```

#### Folding

`queries/folds.scm` enables tree-sitter based folding. To turn it on for VCL buffers, add this to `after/ftplugin/vcl.lua` in your config:

```lua
vim.wo.foldmethod = "expr"
vim.wo.foldexpr = "v:lua.vim.treesitter.foldexpr()"
```

`queries/indents.scm` uses the capture names of [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter) and only takes effect with that plugin's indent module.

## Development

Requires Node.js and the [tree-sitter CLI](https://github.com/tree-sitter/tree-sitter/blob/master/crates/cli/README.md).

```sh
npm install
npx tree-sitter generate
npx tree-sitter test
npx tree-sitter parse example.vcl
```

After editing `grammar.js`, re-run `npx tree-sitter generate` to update `src/parser.c` and friends, then `npx tree-sitter test` to run the corpus tests under `test/corpus/` together with the query tests under `test/highlight/` and `test/tags/`.

The Neovim integration (`build.lua`, `ftdetect/`, `ftplugin/`) has a smoke test that needs Neovim and a C compiler:

```sh
nvim --clean --headless -l test/nvim/smoke.lua
```

## References

- [Varnish Documentation](https://varnish-cache.org/docs/)
- [VCL Syntax](https://varnish-cache.org/docs/trunk/users-guide/vcl-syntax.html)
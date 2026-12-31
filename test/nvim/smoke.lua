local root = vim.fn.fnamemodify(debug.getinfo(1, "S").source:sub(2), ":p:h:h:h")

vim.opt.runtimepath:prepend(root)
dofile(root .. "/build.lua")
vim.cmd("filetype plugin on")
vim.cmd("runtime! ftdetect/*.lua")

vim.cmd.edit(root .. "/example.vcl")
local buf = vim.api.nvim_get_current_buf()

assert(vim.bo[buf].filetype == "vcl", "filetype was not detected")
assert(vim.treesitter.highlighter.active[buf], "highlighting was not started")
assert(not vim.treesitter.get_parser(buf, "vcl"):parse()[1]:root():has_error(), "example.vcl has parse errors")
for _, name in ipairs({ "highlights", "folds", "indents", "tags" }) do
  assert(vim.treesitter.query.get("vcl", name), name .. " query was not found")
end

print("ok")

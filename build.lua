local root = vim.fn.fnamemodify(debug.getinfo(1, "S").source:sub(2), ":p:h")

vim.fn.mkdir(root .. "/parser", "p")
local result = vim
  .system({
    vim.env.CC or "cc",
    "-shared",
    "-fPIC",
    "-Os",
    "-std=c11",
    "-I",
    root .. "/src",
    root .. "/src/parser.c",
    "-o",
    root .. "/parser/vcl.so",
  }, { text = true })
  :wait()
if result.code ~= 0 then
  error("tree-sitter-vcl: failed to compile the parser\n" .. (result.stderr or ""))
end

vim.fn.mkdir(root .. "/queries/vcl", "p")
for _, query in ipairs(vim.fn.glob(root .. "/queries/*.scm", false, true)) do
  assert(vim.uv.fs_copyfile(query, root .. "/queries/vcl/" .. vim.fn.fnamemodify(query, ":t")))
end

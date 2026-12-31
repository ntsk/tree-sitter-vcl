;; Keywords
[
  "vcl"
  "backend"
  "probe"
  "acl"
  "sub"
  "import"
  "include"
  "from"
  "as"
  "if"
  "elsif"
  "elseif"
  "elif"
  "else"
  "return"
  "set"
  "unset"
  "call"
  "new"
] @keyword

;; Operators
[
  "="
  "+="
  "-="
  "*="
  "/="
  "=="
  "!="
  "~"
  "!~"
  "<"
  "<="
  ">"
  ">="
  "&&"
  "||"
  "!"
  "+"
  "-"
  "*"
  "/"
  "%"
] @operator

;; Delimiters
[
  ";"
  "."
] @punctuation.delimiter

[
  "("
  ")"
  "{"
  "}"
] @punctuation.bracket

;; Literals
(string) @string
(long_string) @string
(blob) @string.special
(integer) @number
(float) @number
(duration) @number
(bytes) @number
(boolean) @boolean
(none) @constant.builtin
(version) @number

;; Comments
(comment) @comment

;; Identifiers
(identifier) @variable

;; Built-in variables
(member_expression
  .
  (identifier) @variable.builtin
  (#match? @variable.builtin "^(req|req_top|bereq|beresp|resp|obj|client|server|local|remote|sess|storage)$"))

((identifier) @variable.builtin
  (#eq? @variable.builtin "now"))

;; Function calls and subroutine declarations
(subroutine_declaration
  name: (identifier) @function)

(call_statement
  name: (identifier) @function)

(call_expression
  .
  (identifier) @function)

(call_expression
  .
  (member_expression
    (identifier) @function .))

(function_call
  .
  (identifier) @function)

(function_call
  .
  (member_expression
    (identifier) @function .))

;; Built-in subroutines
(subroutine_declaration
  name: (identifier) @function.builtin
  (#match? @function.builtin "^vcl_"))

(return_statement
  (identifier) @constant)

(named_argument
  name: (identifier) @variable.parameter)

(include_flag
  (identifier) @attribute)

;; ACL declarations
(acl_declaration
  name: (identifier) @type)

(acl_flag
  (identifier) @attribute)

;; Property names
(property_name) @property

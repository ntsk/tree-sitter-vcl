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

;; Special identifiers (built-in subroutines and variables)
((identifier) @function.builtin
  (#match? @function.builtin "^vcl_"))

((identifier) @variable.builtin
  (#match? @variable.builtin "^(req|bereq|beresp|resp|obj|client|server|storage|now)$"))

;; Function calls and subroutine declarations
(subroutine_declaration
  (identifier) @function)

(call_statement
  (identifier) @function)

(call_expression
  (identifier) @function)

(function_call
  (identifier) @function)

(return_statement
  (identifier) @constant)

(named_argument
  name: (identifier) @variable.parameter)

(include_flag
  (identifier) @attribute)

;; ACL declarations
(acl_declaration
  (identifier) @type)

(acl_flag
  (identifier) @attribute)

;; Property names
(property_name) @property

;; Member expressions
(member_expression
  (identifier) @variable)

/**
 * @file Varnish Configuration Language grammar for tree-sitter
 * @author ntsk <ntsk@ntsk.jp>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />

module.exports = grammar({
  name: "vcl",

  extras: $ => [
    /\s/,
    $.comment,
  ],

  rules: {
    source_file: $ => repeat($._statement),

    _statement: $ => choice(
      $.vcl_declaration,
      $.import_statement,
      $.include_statement,
      $.backend_declaration,
      $.probe_declaration,
      $.acl_declaration,
      $.subroutine_declaration,
      $.inline_c,
    ),

    comment: $ => token(choice(
      seq('#', /.*/),
      seq('//', /.*/),
      seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/'),
    )),

    inline_c: $ => token(/C\{([^}]|\}+[^}C])*\}+C/),

    vcl_declaration: $ => seq(
      'vcl',
      field('version', $.version),
      ';'
    ),

    version: $ => /\d+\.\d+/,

    import_statement: $ => seq(
      'import',
      field('name', $.identifier),
      optional(seq('as', field('alias', $.identifier))),
      optional(seq('from', $.string)),
      ';'
    ),

    include_statement: $ => seq(
      'include',
      repeat($.include_flag),
      $.string,
      ';'
    ),

    include_flag: $ => seq(
      choice('+', '-'),
      $.identifier
    ),

    backend_declaration: $ => seq(
      'backend',
      field('name', $.identifier),
      choice(
        seq(
          '{',
          field('properties', $.backend_properties),
          '}'
        ),
        seq(
          alias(choice('none', 'None'), $.none),
          ';'
        )
      )
    ),

    backend_properties: $ => repeat1($.backend_property),

    backend_property: $ => choice(
      seq(
        field('name', $.property_name),
        '=',
        field('value', $.probe_properties)
      ),
      seq(
        field('name', $.property_name),
        '=',
        field('value', choice(
          $.string,
          $.integer,
          $.duration,
          $.blob,
          $.identifier,
        )),
        ';'
      )
    ),

    probe_declaration: $ => seq(
      'probe',
      field('name', $.identifier),
      field('properties', $.probe_properties)
    ),

    probe_properties: $ => seq(
      '{',
      repeat($.probe_property),
      '}'
    ),

    probe_property: $ => seq(
      field('name', $.property_name),
      '=',
      choice(
        repeat1(field('value', $.string)),
        field('value', choice(
          $.integer,
          $.duration,
          $.boolean,
        )),
      ),
      ';'
    ),

    property_name: $ => /\.[a-zA-Z_][a-zA-Z0-9_]*/,

    acl_declaration: $ => seq(
      'acl',
      field('name', $.identifier),
      repeat($.acl_flag),
      '{',
      optional(field('entries', $.acl_entries)),
      '}'
    ),

    acl_flag: $ => seq(
      choice('+', '-'),
      $.identifier,
      optional(seq('(', $.acl_flag, ')'))
    ),

    acl_entries: $ => repeat1($.acl_entry),

    acl_entry: $ => seq(
      optional('!'),
      choice(
        $._acl_address,
        seq('(', optional('!'), $._acl_address, ')')
      ),
      ';'
    ),

    _acl_address: $ => choice(
      $.string,
      seq($.string, '/', $.integer)
    ),

    subroutine_declaration: $ => seq(
      'sub',
      field('name', $.identifier),
      field('body', $.block)
    ),

    block: $ => seq(
      '{',
      repeat($._subroutine_statement),
      '}'
    ),

    _subroutine_statement: $ => choice(
      $.if_statement,
      $.set_statement,
      $.unset_statement,
      $.return_statement,
      $.call_statement,
      $.declaration_statement,
      $.expression_statement,
      $.inline_c,
      $.block,
    ),

    expression_statement: $ => seq(
      $.call_expression,
      ';'
    ),

    if_statement: $ => prec.right(seq(
      'if',
      field('condition', $.condition),
      field('consequence', $.block),
      repeat(seq(
        choice('elsif', 'elseif', 'elif', seq('else', 'if')),
        field('condition', $.condition),
        field('alternative', $.block)
      )),
      optional(seq('else', field('alternative', $.block)))
    )),

    condition: $ => seq(
      '(',
      $._expression,
      ')'
    ),

    set_statement: $ => seq(
      'set',
      field('left', $._expression),
      field('operator', choice('=', '+=', '-=', '*=', '/=')),
      field('right', $._expression),
      ';'
    ),

    unset_statement: $ => seq(
      'unset',
      $._expression,
      ';'
    ),

    return_statement: $ => seq(
      'return',
      optional(seq(
        '(',
        choice(
          $.identifier,
          $.function_call
        ),
        ')'
      )),
      ';'
    ),

    call_statement: $ => seq(
      'call',
      field('name', $.identifier),
      ';'
    ),

    declaration_statement: $ => seq(
      'new',
      field('name', $.identifier),
      '=',
      field('value', choice(
        $.call_expression,
        $.function_call
      )),
      ';'
    ),

    call_expression: $ => choice(
      prec(11, seq(
        choice(
          $.member_expression,
          $.identifier
        ),
        $.arguments
      )),
      prec(10, seq(
        $.member_expression,
        '(',
        ')'
      ))
    ),

    function_call: $ => seq(
      choice(
        $.member_expression,
        $.identifier
      ),
      $.arguments
    ),

    arguments: $ => seq(
      '(',
      optional(seq(
        $._argument,
        repeat(seq(',', $._argument))
      )),
      ')'
    ),

    _argument: $ => choice(
      $._expression,
      $.named_argument,
    ),

    named_argument: $ => seq(
      field('name', $.identifier),
      '=',
      field('value', $._expression)
    ),

    _expression: $ => choice(
      $.binary_expression,
      $.unary_expression,
      $.parenthesized_expression,
      $.call_expression,
      $.member_expression,
      $.string,
      $.long_string,
      $.blob,
      $.integer,
      $.float,
      $.duration,
      $.bytes,
      $.boolean,
      $.identifier,
    ),

    binary_expression: $ => choice(
      prec.left(1, seq(field('left', $._expression), field('operator', '||'), field('right', $._expression))),
      prec.left(2, seq(field('left', $._expression), field('operator', '&&'), field('right', $._expression))),
      prec.left(4, seq(field('left', $._expression), field('operator', '=='), field('right', $._expression))),
      prec.left(4, seq(field('left', $._expression), field('operator', '!='), field('right', $._expression))),
      prec.left(4, seq(field('left', $._expression), field('operator', '~'), field('right', $._expression))),
      prec.left(4, seq(field('left', $._expression), field('operator', '!~'), field('right', $._expression))),
      prec.left(5, seq(field('left', $._expression), field('operator', '<'), field('right', $._expression))),
      prec.left(5, seq(field('left', $._expression), field('operator', '<='), field('right', $._expression))),
      prec.left(5, seq(field('left', $._expression), field('operator', '>'), field('right', $._expression))),
      prec.left(5, seq(field('left', $._expression), field('operator', '>='), field('right', $._expression))),
      prec.left(6, seq(field('left', $._expression), field('operator', '+'), field('right', $._expression))),
      prec.left(6, seq(field('left', $._expression), field('operator', '-'), field('right', $._expression))),
      prec.left(7, seq(field('left', $._expression), field('operator', '*'), field('right', $._expression))),
      prec.left(7, seq(field('left', $._expression), field('operator', '/'), field('right', $._expression))),
      prec.left(7, seq(field('left', $._expression), field('operator', '%'), field('right', $._expression))),
    ),

    unary_expression: $ => choice(
      prec(3, seq(
        field('operator', '!'),
        field('argument', $._expression)
      )),
      prec(8, seq(
        field('operator', '-'),
        field('argument', $._expression)
      )),
    ),

    parenthesized_expression: $ => seq(
      '(',
      $._expression,
      ')'
    ),

    member_expression: $ => prec.left(9, seq(
      choice(
        $.identifier,
        $.call_expression,
        $.parenthesized_expression,
      ),
      repeat1(seq('.', $.identifier))
    )),

    string: $ => /"([^"\\]|\\.)*"/,

    long_string: $ => token(choice(
      /\{"([^"]|"+[^"}])*"+\}/,
      seq('"""', /(.|\n|\r)*?/, '"""'),
    )),

    blob: $ => /:[A-Za-z0-9+\/]*={0,2}:/,

    integer: $ => /\d+/,

    float: $ => /\d+\.\d+/,

    duration: $ => /\d+(\.\d+)?(ms|s|m|h|d|w|y)/,

    bytes: $ => /\d+(\.\d+)?(B|KB|MB|GB|TB)/,

    boolean: $ => choice('true', 'false'),

    identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*(-[a-zA-Z0-9_]+)*/,
  }
});

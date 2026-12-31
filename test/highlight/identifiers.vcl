sub vcl_recv {
# <- keyword
#   ^ function.builtin
  set req.http.X = std.tolower(req.url);
# ^ keyword
#     ^ variable.builtin
#         ^ variable
#              ^ variable
#                  ^ variable
#                      ^ function
#                              ^ variable.builtin
#                                  ^ variable
  call my_sub;
# ^ keyword
#      ^ function
  hash_data(client.ip);
# ^ function
#           ^ variable.builtin
  if (remote.ip ~ purge && req_top.url) {
#     ^ variable.builtin
#                 ^ variable
#                          ^ variable.builtin
  }
  set req.http.client = now;
#     ^ variable.builtin
#              ^ variable
#                       ^ variable.builtin
  return (pass);
# ^ keyword
#         ^ constant
}

sub my_sub {
#   ^ function
}

acl purge {
#   ^ type
  "localhost";
# ^ string
}

backend default {
#       ^ variable
  .host = "127.0.0.1";
# ^ property
}

#!/bin/sh
cd "$(dirname "$0")"
{ cat src/head.html; echo '<script>'; echo '{'; cat src/a_core.js src/b_parse.js src/c_calc.js src/d_ui.js src/e_ui2.js src/f_main.js; echo '}'; echo '</script>'; echo '</body></html>'; } > index.html

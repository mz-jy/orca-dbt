#!/bin/sh
# Stands in for dbt in src/worker.test.ts, answering the way dbt v2 (Fusion) does: `show`
# echoes FAKE_GREETING (from fixtures/workspace/.env), the folder it runs in and an integer past
# 2^53. `wrapped` stands in for a wrapper such as `just dbt`: it says so, then runs the rest as dbt.
case "$1" in
  wrapped)
    shift
    echo '{"info":{"name":"Generic","level":"error","msg":"through the wrapper"}}'
    exec sh "$0" "$@"
    ;;
  --version) echo "dbt-fusion 2.0.0-test" ;;
  show)
    printf '{"info":{"name":"ShowNode","level":"info"},"data":{"columns":["greeting","folder","big_int"],"preview":"[{\\"greeting\\":\\"%s\\",\\"folder\\":\\"%s\\",\\"big_int\\":-8526001938431947507}]"}}\n' "$FAKE_GREETING" "$(basename "$PWD")"
    ;;
  parse)
    echo '{"info":{"name":"Generic","level":"error","msg":"error: dbt1060: Ignored unexpected key"}}'
    exit 1
    ;;
esac
